<?php

/**
 * Server-side rendering of the `mppps/post-details` block.
 */
if (!isset($block) || !isset($attributes)) {
    return '';
}

$context = $block->context;
$postIDs = $context['mppps/postIDs'] ?? [];
$postType = $context['mppps/postType'] ?? '';
$detailsSize = $attributes['selectedDetailsSize'] ?? '';
$showViewItinerary = isset($attributes['showViewItinerary']) ? (bool) $attributes['showViewItinerary'] : true;
$showOpenInNewTab = isset($attributes['showOpenInNewTab']) ? (bool) $attributes['showOpenInNewTab'] : true;

if (empty($postIDs)) {
    return '';
}

$query = new WP_Query([
    'post_type' => $postType,
    'post__in' => $postIDs,
    'posts_per_page' => -1,
    // No pagination: skip the found rows count query
    'no_found_rows' => true
]);

if (!$query->have_posts()) {
    return '';
}

$content = '<div class="details-wrapper">';

while ($query->have_posts()) {
    $query->the_post();
    $post_id = get_the_ID();

    if (!in_array($post_id, $postIDs)) {
        continue;
    }

    $lat = get_post_meta($post_id, 'lat', true);
    $lng = get_post_meta($post_id, 'lng', true);

    // Fallback to mappps_lat/mappps_lng meta fields if lat/lng are not available
    if (empty($lat) || empty($lng)) {
        $mappps_lat = get_post_meta($post_id, 'mappps_lat', true);
        $mappps_lng = get_post_meta($post_id, 'mappps_lng', true);
        if (!empty($mappps_lat) && !empty($mappps_lng)) {
            $lat = $mappps_lat;
            $lng = $mappps_lng;
        }
    }

    // Fallback to ACF fields if available
    if ((empty($lat) || empty($lng)) && function_exists('get_field')) {
        $acf_lat = get_field('mappps_lat', $post_id);
        $acf_lng = get_field('mappps_lng', $post_id);
        if (!empty($acf_lat) && !empty($acf_lng)) {
            $lat = $acf_lat;
            $lng = $acf_lng;
        }
    }

    // Fallback to the GeoJSON shapes: first Point, otherwise start of the first path
    if (empty($lat) || empty($lng)) {
        $geojson_point = Mappps\GeoJson\get_itinerary_point($post_id);
        if ($geojson_point !== null) {
            [$lat, $lng] = $geojson_point;
        }
    }

    $block_content = Mappps\Blocks\render_post_inner_blocks($block, $post_id, (string) get_post_type());

    // Wrap the render inner blocks in a `article` element with the appropriate post classes.
    $post_classes = implode(' ', get_post_class('wp-block-post'));

    // Build CTA header
    $cta_header = '<div class="header__cta-wrapper">
        <button
            aria-label="' . esc_attr__('Expand', 'mappps') . '"
            class="custom-button custom-button__only-icon cta-wrapper__expand"
            title="' . esc_attr__('Expand', 'mappps') . '"
            data-text-shrink="' . esc_attr__('Shrink', 'mappps') . '"
            data-text-expand="' . esc_attr__('Expand', 'mappps') . '"
            data-icon-shrink="icon-mappps-shrink"
            data-icon-expand="icon-mappps-enlarge"
        >
            <span class="icon-mappps-enlarge"></span>
            <span class="screen-reader-text">' . esc_html__('Expand/Shrink', 'mappps') . '</span>
        </button>';

    if ($showOpenInNewTab) {
        $cta_header .= '
        <a
            class="custom-button custom-button__only-icon cta-wrapper__new-tab"
            href="' . esc_url(get_permalink($post_id)) . '"
            target="_blank"
            title="' . esc_attr__('Open in new tab', 'mappps') . '"
        >
            <span class="icon-mappps-new-tab"></span>
            <span class="screen-reader-text">' . esc_html__('Open in new tab', 'mappps') . '</span>
        </a>';
    }

    if ($showViewItinerary && !empty($lat) && !empty($lng)) {
        $cta_header .= '
        <a
            class="custom-button custom-button__only-icon cta-wrapper__map"
            href="https://maps.google.com/maps?daddr=' . esc_attr($lat) . ',' . esc_attr($lng) . '&amp;ll="
            rel="noreferrer"
            target="_blank"
            title="' . esc_attr__('View itinerary', 'mappps') . '"
        >
            <span class="icon-mappps-map"></span>
            <span class="screen-reader-text">' . esc_html__('View itinerary', 'mappps') . '</span>
        </a>';
    }

    $cta_header .= '
        <button
            aria-label="' . esc_attr__('Close preview', 'mappps') . '"
            class="custom-button custom-button__only-icon cta-wrapper__close"
            title="' . esc_attr__('Close preview', 'mappps') . '"
        >
            <span class="icon-mappps-cross"></span>
            <span class="screen-reader-text">' . esc_html__('Close preview', 'mappps') . '</span>
        </button>
    </div>';

    // Replace article tag with shrinked version
    $article_open = '<article class="wp-block-mppps-post-details" style="--details-size:' . esc_attr($detailsSize) . '">';
    $article_open_shrinked = '<article class="wp-block-mppps-post-details" style="--details-size:' . esc_attr($detailsSize) . '" data-expanded="false">';
    $block_content = str_replace($article_open, $article_open_shrinked . $cta_header, $block_content);

    // Process HTML
    $block_html = new WP_HTML_Tag_Processor($block_content);
    if ($block_html->next_tag(['class_name' => 'wp-block-mppps-post-details'])) {
        $block_html->add_class($post_classes);
        $block_html->set_attribute('data-wp-key', 'post-details-item-' . $post_id);
        $block_html->set_attribute('data-hidden', 'true');
    }

    $content .= $block_html->get_updated_html();
}

$content .= '</div>';

wp_reset_postdata();

echo $content;
