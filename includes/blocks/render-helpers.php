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
