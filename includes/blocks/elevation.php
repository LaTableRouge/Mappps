<?php

/**
 * Elevation helpers: stats and SVG profile of GeoJSON paths having a 3rd (elevation) coordinate.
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

const ELEVATION_GAIN_THRESHOLD = 3.0; // meters, filters GPS noise
const ELEVATION_MAX_SAMPLES = 200;
const ELEVATION_CHART_WIDTH = 300;
const ELEVATION_CHART_HEIGHT = 80;

/**
 * Great-circle distance in meters.
 */
function haversine(float $lat1, float $lng1, float $lat2, float $lng2): float {
    $earth_radius = 6371008.8;
    $d_lat = deg2rad($lat2 - $lat1);
    $d_lng = deg2rad($lng2 - $lng1);
    $a = sin($d_lat / 2) ** 2 + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($d_lng / 2) ** 2;

    return 2 * $earth_radius * asin(min(1.0, sqrt($a)));
}

/**
 * Cumulative distance (meters) at each position.
 *
 * @param array<int, array{0: float, 1: float, 2: float}> $line
 * @return float[]
 */
function get_cumulative_distances(array $line): array {
    $distances = [0.0];
    for ($i = 1, $count = count($line); $i < $count; $i++) {
        $distances[] = $distances[$i - 1] + haversine($line[$i - 1][1], $line[$i - 1][0], $line[$i][1], $line[$i][0]);
    }

    return $distances;
}

/**
 * Distance, elevation gain/loss (with hysteresis) and min/max elevation.
 *
 * @param array<int, array{0: float, 1: float, 2: float}> $line
 * @return array{distance: float, gain: float, loss: float, min: float, max: float}
 */
function get_elevation_stats(array $line): array {
    $elevations = array_column($line, 2);
    $distances = get_cumulative_distances($line);
    $gain = 0.0;
    $loss = 0.0;
    $reference = $elevations[0];

    foreach ($elevations as $elevation) {
        $delta = $elevation - $reference;
        if (abs($delta) >= ELEVATION_GAIN_THRESHOLD) {
            if ($delta > 0) {
                $gain += $delta;
            } else {
                $loss -= $delta;
            }
            $reference = $elevation;
        }
    }

    return [
        'distance' => (float) end($distances),
        'gain' => $gain,
        'loss' => $loss,
        'min' => (float) min($elevations),
        'max' => (float) max($elevations),
    ];
}

/**
 * Resample the line at an even distance step.
 *
 * @param array<int, array{0: float, 1: float, 2: float}> $line
 * @return array<int, array{0: float, 1: float, 2: float, 3: float}> [distance, ele, lat, lng]
 */
function get_elevation_samples(array $line, int $max = ELEVATION_MAX_SAMPLES): array {
    $distances = get_cumulative_distances($line);
    $total = (float) end($distances);
    $count = count($line);

    if ($total <= 0.0) {
        return [];
    }

    $steps = max(2, min($max, $count));
    $samples = [];
    $index = 0;

    for ($s = 0; $s < $steps; $s++) {
        $target = $total * $s / ($steps - 1);
        while ($index < $count - 1 && $distances[$index + 1] < $target) {
            $index++;
        }

        // Pick the closest of the two surrounding positions
        $next = min($index + 1, $count - 1);
        $closest = abs($distances[$next] - $target) < abs($target - $distances[$index]) ? $next : $index;
        $samples[] = [
            round($target, 1),
            round($line[$closest][2], 1),
            round($line[$closest][1], 6),
            round($line[$closest][0], 6),
        ];
    }

    return $samples;
}

/**
 * Build the SVG `d` attributes of the profile line and area.
 *
 * @param array<int, array{0: float, 1: float, 2: float, 3: float}> $samples
 * @return array{line: string, area: string}
 */
function get_elevation_paths(array $samples, float $min, float $max): array {
    $total = $samples[count($samples) - 1][0] ?: 1.0;
    $range = ($max - $min) ?: 1.0;
    $padding = 4;
    $height = ELEVATION_CHART_HEIGHT - $padding;

    $points = array_map(
        static fn(array $sample): string => sprintf(
            '%.1f,%.1f',
            $sample[0] / $total * ELEVATION_CHART_WIDTH,
            $padding + (1 - ($sample[1] - $min) / $range) * ($height - $padding)
        ),
        $samples
    );

    $line = 'M' . implode(' L', $points);

    return [
        'line' => $line,
        'area' => $line . sprintf(' L%d,%d L0,%d Z', ELEVATION_CHART_WIDTH, ELEVATION_CHART_HEIGHT, ELEVATION_CHART_HEIGHT),
    ];
}

/**
 * Render the elevation stats and/or profile of a post (empty string when its GeoJSON has no elevation).
 * Used by the `mppps/elevation-profile` block: the wrapper gets the block supports attributes (colors, spacing...).
 */
function render_elevation_profile(int $post_id, bool $show_stats = true, bool $show_chart = true): string {
    if (!$show_stats && !$show_chart) {
        return '';
    }

    $line = \Mappps\GeoJson\elevation_line(\Mappps\GeoJson\get_post_geojson($post_id));
    if ($line === null) {
        return '';
    }

    $samples = get_elevation_samples($line);
    if (count($samples) < 2) {
        return '';
    }

    $stats = get_elevation_stats($line);
    $distance_km = number_format_i18n($stats['distance'] / 1000, 1);
    $content = '';

    if ($show_stats) {
        $items = [
            __('Distance', 'mappps') => $distance_km . ' km',
            __('Elevation gain', 'mappps') => '+' . number_format_i18n($stats['gain']) . ' m',
            __('Elevation loss', 'mappps') => '-' . number_format_i18n($stats['loss']) . ' m',
            __('Min. / max. altitude', 'mappps') => number_format_i18n($stats['min']) . ' / ' . number_format_i18n($stats['max']) . ' m',
        ];

        $content .= '<dl class="elevation-profile__stats">';
        foreach ($items as $label => $value) {
            $content .= '<div class="elevation-profile__stat"><dt>' . esc_html($label) . '</dt><dd>' . esc_html($value) . '</dd></div>';
        }
        $content .= '</dl>';
    }

    $wrapper_extra = ['class' => 'elevation-profile'];

    if ($show_chart) {
        $paths = get_elevation_paths($samples, $stats['min'], $stats['max']);
        $aria_label = sprintf(
            /* translators: 1: distance in km, 2: min altitude, 3: max altitude */
            __('Elevation profile: %1$s km, from %2$s m to %3$s m', 'mappps'),
            $distance_km,
            number_format_i18n($stats['min']),
            number_format_i18n($stats['max'])
        );

        $content .= sprintf(
            '<svg class="elevation-profile__chart" viewBox="0 0 %1$d %2$d" preserveAspectRatio="none" role="img" aria-label="%3$s">
                <path class="elevation-profile__area" d="%4$s" />
                <path class="elevation-profile__line" d="%5$s" vector-effect="non-scaling-stroke" />
                <line class="elevation-profile__cursor" x1="0" x2="0" y1="0" y2="%2$d" vector-effect="non-scaling-stroke" />
            </svg>
            <figcaption class="elevation-profile__tooltip" aria-live="polite"></figcaption>',
            ELEVATION_CHART_WIDTH,
            ELEVATION_CHART_HEIGHT,
            esc_attr($aria_label),
            esc_attr($paths['area']),
            esc_attr($paths['line'])
        );

        // Read by the hover script (cursor, tooltip and map dot)
        $wrapper_extra['data-samples'] = (string) wp_json_encode($samples);
    }

    // get_block_wrapper_attributes() escapes the values
    return '<figure ' . get_block_wrapper_attributes($wrapper_extra) . '>' . $content . '</figure>';
}
