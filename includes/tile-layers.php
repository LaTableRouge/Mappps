<?php

/**
 * Map tile layers registry: built-in layers + custom layers managed on the settings page.
 *
 * @package Mappps
 */

declare(strict_types=1);

namespace Mappps\TileLayers;

// Exit if accessed directly.
if (!defined('ABSPATH')) {
    exit;
}

const OPTION_NAME = 'mappps_tile_layers';
const HIDDEN_OPTION_NAME = 'mappps_hidden_tile_layers';
const CUSTOM_ID_PREFIX = 'custom-';
const MAX_ZOOM_LIMIT = 22;

/**
 * Block script handles that need the layers registry.
 * The map is rendered by the editor script of `mppps/map` / `mppps/mappps`
 * and on the frontend by the view script of `mppps/mappps-blocks` / `mppps/mappps`.
 */
const SCRIPT_TARGETS = [
    ['mppps/map', 'editorScript'],
    ['mppps/mappps', 'editorScript'],
    ['mppps/mappps-blocks', 'viewScript'],
    ['mppps/mappps', 'viewScript'],
];

/**
 * URLs of built-in layers removed from the plugin (CARTO now requires an API key, "OSM Mapnik" duplicated "OSM").
 * Blocks saved with them fall back to the first available layer.
 */
const REMOVED_LAYER_URLS = [
    'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}{r}.png',
];

/**
 * Built-in layers.
 *
 * @return array<int, array{id: string, label: string, url: string, attribution: string, maxZoom: int}>
 */
function get_default_layers(): array {
    $osm_attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

    return [
        [
            'id' => 'osm',
            'label' => 'OSM',
            'url' => 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            'attribution' => $osm_attribution,
            'maxZoom' => 18,
        ],
        [
            'id' => 'esri-world-imagery',
            'label' => __('World Imagery', 'mappps'),
            'url' => 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            'attribution' => 'Tiles &copy; Esri',
            'maxZoom' => 18,
        ],
        [
            'id' => 'opentopomap',
            'label' => __('Open Topo Map', 'mappps'),
            'url' => 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
            'attribution' => $osm_attribution . ', <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)',
            'maxZoom' => 17,
        ],
        [
            'id' => 'cyclosm',
            'label' => __('CyclOSM', 'mappps'),
            'url' => 'https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png',
            'attribution' => $osm_attribution . ', <a href="https://www.cyclosm.org">CyclOSM</a>, tiles by <a href="https://openstreetmap.fr">OpenStreetMap France</a>',
            'maxZoom' => 20,
        ],
        [
            'id' => 'ign-plan-v2',
            'label' => __('Plan IGN v2 (France)', 'mappps'),
            'url' => 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&FORMAT=image/png&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}',
            'attribution' => '&copy; <a href="https://www.ign.fr">IGN</a> – <a href="https://geoservices.ign.fr">Géoplateforme</a>',
            'maxZoom' => 18,
        ],
    ];
}

/**
 * A tile URL template must be http(s), contain {z}/{x}/{y} and no characters that could break out of an attribute.
 */
function is_valid_tile_url(string $url): bool {
    return (bool) preg_match('#^https?://[^\s"\'<>`]+$#i', $url)
        && str_contains($url, '{z}')
        && str_contains($url, '{x}')
        && str_contains($url, '{y}');
}

/**
 * Sanitize the custom layers option. Invalid or duplicate layers are dropped.
 *
 * @param mixed $value Raw option value.
 * @return array<int, array{id: string, label: string, url: string, attribution: string, maxZoom: int}>
 */
function sanitize_custom_layers(mixed $value): array {
    if (!is_array($value)) {
        return [];
    }

    $layers = [];
    $seen_ids = [];
    // Built-in layers can be overridden (e.g. to add an API key) by saving a layer with the same id
    $default_ids = array_column(get_default_layers(), 'id');

    foreach ($value as $layer) {
        if (!is_array($layer)) {
            continue;
        }

        $label = sanitize_text_field((string) ($layer['label'] ?? ''));
        $url = trim((string) ($layer['url'] ?? ''));
        $id = sanitize_title((string) ($layer['id'] ?? ''));
        if ($id === '') {
            $id = sanitize_title($label);
        }
        if (!in_array($id, $default_ids, true) && !str_starts_with($id, CUSTOM_ID_PREFIX)) {
            $id = CUSTOM_ID_PREFIX . $id;
        }

        if ($label === '' || !is_valid_tile_url($url) || isset($seen_ids[$id])) {
            continue;
        }

        $seen_ids[$id] = true;
        $layers[] = [
            'id' => $id,
            'label' => $label,
            'url' => $url,
            // Rendered as HTML by Leaflet's attribution control: links only
            'attribution' => wp_kses(
                (string) ($layer['attribution'] ?? ''),
                ['a' => ['href' => true, 'target' => true, 'rel' => true]]
            ),
            'maxZoom' => min(MAX_ZOOM_LIMIT, absint($layer['maxZoom'] ?? 18)),
        ];
    }

    return $layers;
}

/**
 * Sanitize the hidden built-in layers option: known built-in ids only, without duplicates.
 *
 * @param mixed $value Raw option value.
 * @return string[]
 */
function sanitize_hidden_layers(mixed $value): array {
    if (!is_array($value)) {
        return [];
    }

    $default_ids = array_column(get_default_layers(), 'id');
    $ids = array_filter(
        array_map(static fn ($id): string => is_string($id) ? sanitize_title($id) : '', $value),
        static fn (string $id): bool => in_array($id, $default_ids, true)
    );

    return array_values(array_unique($ids));
}

/**
 * Register the layers options, editable through /wp/v2/settings (manage_options).
 */
function register_layers_setting(): void {
    register_setting(
        'mappps',
        HIDDEN_OPTION_NAME,
        [
            'type' => 'array',
            'default' => [],
            'sanitize_callback' => __NAMESPACE__ . '\sanitize_hidden_layers',
            'show_in_rest' => [
                'schema' => [
                    'type' => 'array',
                    'items' => ['type' => 'string'],
                ],
            ],
        ]
    );

    register_setting(
        'mappps',
        OPTION_NAME,
        [
            'type' => 'array',
            'default' => [],
            'sanitize_callback' => __NAMESPACE__ . '\sanitize_custom_layers',
            'show_in_rest' => [
                'schema' => [
                    'type' => 'array',
                    'items' => [
                        'type' => 'object',
                        'properties' => [
                            'id' => ['type' => 'string'],
                            'label' => ['type' => 'string'],
                            'url' => ['type' => 'string'],
                            'attribution' => ['type' => 'string'],
                            'maxZoom' => ['type' => 'integer', 'minimum' => 0, 'maximum' => MAX_ZOOM_LIMIT],
                        ],
                        'additionalProperties' => false,
                    ],
                ],
            ],
        ]
    );
}
add_action('init', __NAMESPACE__ . '\register_layers_setting');

/**
 * Saved layers (keyed by id) and hidden built-in ids, read and sanitized once per request.
 *
 * @return array{layers: array<string, array<string, mixed>>, hidden_ids: string[]}
 */
function get_saved_settings(): array {
    static $settings = null;

    if ($settings === null) {
        $settings = [
            'layers' => array_column(sanitize_custom_layers(get_option(OPTION_NAME, [])), null, 'id'),
            'hidden_ids' => sanitize_hidden_layers(get_option(HIDDEN_OPTION_NAME, [])),
        ];
    }

    return $settings;
}

/**
 * Built-in layers (with their saved overrides applied) followed by the custom ones.
 *
 * @return array<int, array<string, mixed>>
 */
function get_layers(): array {
    ['layers' => $saved_layers, 'hidden_ids' => $hidden_ids] = get_saved_settings();
    $visible_defaults = array_filter(
        get_default_layers(),
        static fn (array $layer): bool => !in_array($layer['id'], $hidden_ids, true)
    );

    // Overrides of hidden built-in layers are ignored
    foreach ($hidden_ids as $hidden_id) {
        unset($saved_layers[$hidden_id]);
    }

    $layers = array_map(
        static function (array $layer) use (&$saved_layers): array {
            $override = $saved_layers[$layer['id']] ?? null;
            unset($saved_layers[$layer['id']]);

            if (!$override) {
                return $layer;
            }

            // Empty override fields (e.g. attribution) keep the default value
            $override = array_filter($override, static fn ($value): bool => $value !== '');

            return array_merge($layer, $override);
        },
        array_values($visible_defaults)
    );

    return array_merge($layers, array_values($saved_layers));
}

/**
 * Values (ids and URLs) of removed or hidden built-in layers: blocks saved with them fall back to the first available layer.
 *
 * @return string[]
 */
function get_removed_values(): array {
    ['layers' => $saved_layers, 'hidden_ids' => $hidden_ids] = get_saved_settings();
    $values = REMOVED_LAYER_URLS;

    foreach (get_default_layers() as $layer) {
        if (!in_array($layer['id'], $hidden_ids, true)) {
            continue;
        }

        $values = [...$values, $layer['id'], $layer['url']];
        if (isset($saved_layers[$layer['id']])) {
            $values[] = $saved_layers[$layer['id']]['url'];
        }
    }

    return array_values(array_unique($values));
}

/**
 * Expose the layers registry to the block scripts as `window.mapppsTileLayers`.
 * Runs after the blocks (and their script handles) are registered.
 */
function add_layers_to_block_scripts(): void {
    $data = wp_json_encode([
        'layers' => get_layers(),
        'removedUrls' => get_removed_values(),
        // Only used by the editor to link to the settings page
        'settingsUrl' => current_user_can('manage_options') ? admin_url('admin.php?page=' . \Mappps\MAP_LAYERS_PAGE_SLUG) : '',
    ]);

    if ($data === false) {
        return;
    }

    foreach (SCRIPT_TARGETS as [$block_name, $field_name]) {
        wp_add_inline_script(
            generate_block_asset_handle($block_name, $field_name),
            'window.mapppsTileLayers = ' . $data . ';',
            'before'
        );
    }
}
add_action('init', __NAMESPACE__ . '\add_layers_to_block_scripts', 20);
