<?php

declare(strict_types=1);

namespace Mappps;

if (!defined('ABSPATH')) {
    exit;
} // Exit if accessed directly

// See: https://developer.wordpress.org/news/2024/03/26/how-to-use-wordpress-react-components-for-plugin-pages/

function enqueue_assets(string $admin_page): void {
    global $post;

    // Computed at runtime: the submenu hook name depends on the (translated) top-level menu title
    $is_map_layers_page = $admin_page === get_plugin_page_hookname(MAP_LAYERS_PAGE_SLUG, ADMIN_PAGE_SLUG);
    $is_admin_page = $admin_page === 'toplevel_page_' . ADMIN_PAGE_SLUG || $is_map_layers_page;
    $is_post_edit_screen = in_array($admin_page, ['post.php', 'post-new.php'], true);

    // Only load the bundle where it is used: the plugin pages and the post edit screens (media selector)
    if (!$is_admin_page && !$is_post_edit_screen) {
        return;
    }

    $asset_file = MPPPS_PATH . 'build/index.asset.php';

    if (!file_exists($asset_file)) {
        return;
    }

    $asset = include $asset_file;

    $scripts_handle = 'mppps_scripts';
    $styles_handle = 'mppps_styles';

    wp_enqueue_script(
        $scripts_handle,
        MPPPS_URL . 'build/index.js',
        $asset['dependencies'],
        $asset['version'],
        ['in_footer' => true]
    );

    // The map layers manager uses @wordpress/components
    $style_dependencies = $is_map_layers_page ? ['wp-components'] : [];

    if (is_rtl()) {
        wp_enqueue_style(
            $styles_handle,
            MPPPS_URL . 'build/index-rtl.css',
            $style_dependencies,
            $asset['version'],
            'screen'
        );
    }else {
        wp_enqueue_style(
            $styles_handle,
            MPPPS_URL . 'build/index.css',
            $style_dependencies,
            $asset['version'],
            'screen'
        );
    }

    wp_set_script_translations(
        $scripts_handle,
        'mappps',
        MPPPS_LANG_PATH
    );

    $plugin_data = get_plugin_data(MPPPS_BASE_FILE, false, false);
    $plugin_version = $plugin_data['Version'];

    // wp_add_inline_script + wp_json_encode keeps real booleans (wp_localize_script casts them to strings)
    $admin_args = [
        'is_admin_page' => $is_admin_page,
        'supports_custom_fields' => $post instanceof \WP_Post && post_type_supports($post->post_type, 'custom-fields'),
        'plugin_version' => $plugin_version,
        'admin_page' => $is_map_layers_page ? 'map-layers' : 'overview',
        'map_layers_url' => admin_url('admin.php?page=' . MAP_LAYERS_PAGE_SLUG),
        'default_tile_layers' => $is_map_layers_page ? TileLayers\get_default_layers() : [],
    ];
    wp_add_inline_script(
        $scripts_handle,
        'window.mappps_admin_args = ' . wp_json_encode($admin_args) . ';',
        'before'
    );
}
add_action('admin_enqueue_scripts', __NAMESPACE__ . '\enqueue_assets');
