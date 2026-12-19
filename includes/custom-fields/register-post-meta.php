<?php

/**
 * Register the Mappps post meta (coordinates and marker image).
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
    }
}
add_action('init', __NAMESPACE__ . '\register_post_meta_fields');
