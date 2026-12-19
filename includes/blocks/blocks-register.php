<?php

declare(strict_types=1);

namespace Mappps\Blocks;

if (!defined('ABSPATH')) {
    exit;
} // Exit if accessed directly

/**
 * Registers the blocks from their built `block.json` files (one folder per block).
 * Behind the scenes, it also registers their assets so they can be enqueued
 * in the corresponding context.
 *
 * @see https://developer.wordpress.org/reference/functions/register_block_type/
 */
function register_react_blocks(): void {
    $block_files = glob(MPPPS_BLOCKS_PATH . '/*/block.json') ?: [];

    // Read by the frontend view scripts to query the REST API
    $frontend_data = [
        'url' => get_site_url(),
        'rest_url' => get_rest_url(null, ''),
    ];

    foreach ($block_files as $block_file) {
        $block_type = register_block_type(wp_normalize_path($block_file));
        if (!$block_type instanceof \WP_Block_Type) {
            continue;
        }

        foreach ([...$block_type->editor_script_handles, ...$block_type->view_script_handles] as $handle) {
            wp_set_script_translations($handle, 'mappps', MPPPS_LANG_PATH);
        }

        foreach ($block_type->view_script_handles as $handle) {
            wp_localize_script($handle, 'fw_data', $frontend_data);
        }
    }
}
add_action('init', __NAMESPACE__ . '\register_react_blocks');
