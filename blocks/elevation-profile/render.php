<?php

/**
 * Server-side rendering of the `mppps/elevation-profile` block.
 */
if (!isset($block) || !isset($attributes)) {
    return '';
}

$post_id = (int) ($block->context['postId'] ?? get_the_ID());
$show_stats = isset($attributes['showStats']) ? (bool) $attributes['showStats'] : true;
$show_chart = isset($attributes['showChart']) ? (bool) $attributes['showChart'] : true;

if ($post_id <= 0) {
    return '';
}

// Escaped in render_elevation_profile()
echo Mappps\Blocks\render_elevation_profile($post_id, $show_stats, $show_chart); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
