<?php

/**
 * Server-side rendering of the `mppps/post-template` block.
 */
if (!isset($block) || !isset($attributes)) {
    return '';
}

$context = $block->context;
$postIDs = array_map('intval', (array) ($context['mppps/postIDs'] ?? []));
$postType = $context['mppps/postType'] ?? '';
$stickyParams = $context['mppps/stickyParams'] ?? '';
$order = $context['mppps/orderParams'] ?? 'desc';
$orderBy = $context['mppps/orderByParams'] ?? 'date';

$ignoreSticky = false;
if ($stickyParams === 'ignore') {
    $ignoreSticky = true;
}

if (empty($postIDs)) {
    return '';
}

$query = new WP_Query([
    'post_type' => $postType,
    'post__in' => $postIDs,
    'posts_per_page' => -1,
    // No pagination: skip the found rows count query
    'no_found_rows' => true,
    'ignore_sticky_posts' => $ignoreSticky,
    'order' => $order,
    'orderby' => $orderBy
]);

if (!$query->have_posts()) {
    return '';
}

$content = '<div class="post-template__posts-wrapper"><div class="post-template__scroll-wrapper">';

while ($query->have_posts()) {
    $query->the_post();
    $post_id = get_the_ID();

    // WP_Query can prepend sticky posts that are not in `post__in`
    if (!in_array($post_id, $postIDs, true)) {
        continue;
    }

    $block_content = Mappps\Blocks\render_post_inner_blocks($block, $post_id, (string) get_post_type());

    // Core post classes, added to the rendered `article`
    $post_classes = implode(' ', get_post_class('wp-block-post'));

    // Process HTML
    $block_html = new WP_HTML_Tag_Processor($block_content);
    if ($block_html->next_tag(['class_name' => 'wp-block-mppps-post-template'])) {
        $block_html->add_class($post_classes);
        $block_html->set_attribute('data-wp-key', 'post-template-item-' . $post_id);
    }

    $content .= $block_html->get_updated_html();
}

$content .= '</div></div>';

wp_reset_postdata();

echo $content;
