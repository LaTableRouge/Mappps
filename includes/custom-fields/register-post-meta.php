<?php

/**
 * Register the Mappps post meta (coordinates, marker image and GeoJSON shapes).
 *
 * @package Mappps
 * @subpackage CustomFields
 */

declare(strict_types=1);

namespace Mappps\CustomFields;

// Exit if accessed directly.
if (!defined('ABSPATH')) {
    exit;
}

const COORDINATES_META_KEYS = ['lat', 'lng', 'mappps_lat', 'mappps_lng'];
const MARKER_META_KEY = 'mappps_marker';

/**
 * Validate a GeoJSON string: returns the re-encoded JSON, or an empty string when invalid.
 */
function sanitize_geojson(mixed $value): string {
    if (!is_string($value) || trim($value) === '') {
        return '';
    }

    // Decode as objects so empty `{}` (e.g. properties) round-trip unchanged.
    $data = json_decode($value);
    if (!$data instanceof \stdClass || !in_array($data->type ?? null, \Mappps\GeoJson\TYPES, true)) {
        return '';
    }

    $encoded = wp_json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

    return is_string($encoded) ? $encoded : '';
}

/**
 * Register the meta on every REST-enabled post type that supports the editor and custom fields.
 */
function register_post_meta_fields(): void {
    foreach (get_post_types(['show_in_rest' => true]) as $post_type) {
        if (!post_type_supports($post_type, 'editor') || !post_type_supports($post_type, 'custom-fields')) {
            continue;
        }

        $common_args = [
            'show_in_rest' => true,
            'single' => true,
            'sanitize_callback' => 'wp_strip_all_tags',
            // WP 7.2: revisions/autosaves only include meta registered for revisions
            'revisions_enabled' => post_type_supports($post_type, 'revisions'),
        ];

        foreach (COORDINATES_META_KEYS as $meta_key) {
            register_post_meta($post_type, $meta_key, array_merge($common_args, ['type' => 'number']));
        }

        register_post_meta($post_type, MARKER_META_KEY, array_merge($common_args, [
            'type' => 'string',
            'description' => __('Mappps custom image field for posts/pages', 'mappps'),
        ]));

        register_post_meta($post_type, \Mappps\GeoJson\META_KEY, array_merge($common_args, [
            'type' => 'string',
            'description' => __('Mappps GeoJSON shapes (markers, circles, lines, polygons) for posts/pages', 'mappps'),
            'sanitize_callback' => __NAMESPACE__ . '\sanitize_geojson',
        ]));
    }
}
add_action('init', __NAMESPACE__ . '\register_post_meta_fields');
