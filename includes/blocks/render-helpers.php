<?php

/**
 * Shared helpers for the server-side rendered blocks (post-template, post-details).
 *
 * @package Mappps
 * @subpackage Blocks
 */

declare(strict_types=1);

namespace Mappps\Blocks;

// Exit if accessed directly.
if (!defined('ABSPATH')) {
    exit;
}

/**
 * Render the inner blocks of a "template" block for a given post,
 * the same way core/post-template does.
 */
function render_post_inner_blocks(\WP_Block $block, int $post_id, string $post_type): string {
    // Set the block name to one that does not correspond to an existing registered block.
    // This ensures that for the inner instances of the block, we do not render any block supports.
    $block_instance = $block->parsed_block;
    $block_instance['blockName'] = 'core/null';

    $filter_block_context = static function (array $context) use ($post_id, $post_type): array {
        $context['postType'] = $post_type;
        $context['postId'] = $post_id;

        return $context;
    };

    // Use an early priority so that other 'render_block_context' filters have access to the values.
    add_filter('render_block_context', $filter_block_context, 1);
    // Render with `dynamic` set to `false` to prevent calling `render_callback`
    // and ensure that no wrapper markup is included.
    $block_content = (new \WP_Block($block_instance))->render(['dynamic' => false]);
    remove_filter('render_block_context', $filter_block_context, 1);

    return $block_content;
}

/**
 * Coordinates of a post, resolved like `normalizeMapPost()` (src/helpers/scripts/functions.ts):
 * `lat`/`lng` meta, then the `mappps_lat`/`mappps_lng` meta as a fallback, then the ACF/SCF fields override both.
 *
 * @return array{lat: mixed, lng: mixed}
 */
function get_post_coordinates(int $post_id): array {
    $lat = get_post_meta($post_id, 'lat', true);
    $lng = get_post_meta($post_id, 'lng', true);

    if (empty($lat) || empty($lng)) {
        $mappps_lat = get_post_meta($post_id, 'mappps_lat', true);
        $mappps_lng = get_post_meta($post_id, 'mappps_lng', true);
        if (!empty($mappps_lat) && !empty($mappps_lng)) {
            $lat = $mappps_lat;
            $lng = $mappps_lng;
        }
    }

    if (function_exists('get_field')) {
        $acf_lat = get_field('mappps_lat', $post_id);
        $acf_lng = get_field('mappps_lng', $post_id);
        if (!empty($acf_lat) && !empty($acf_lng)) {
            $lat = $acf_lat;
            $lng = $acf_lng;
        }
    }

    return ['lat' => $lat, 'lng' => $lng];
}
