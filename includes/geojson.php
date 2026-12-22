<?php

/**
 * GeoJSON helpers for the `mappps_geojson` field: reading and geometry lookups.
 *
 * @package Mappps
 * @subpackage GeoJson
 */

declare(strict_types=1);

namespace Mappps\GeoJson;

// Exit if accessed directly.
if (!defined('ABSPATH')) {
    exit;
}

const META_KEY = 'mappps_geojson';
const TYPES = [
    'FeatureCollection',
    'Feature',
    'Point',
    'MultiPoint',
    'LineString',
    'MultiLineString',
    'Polygon',
    'MultiPolygon',
    'GeometryCollection',
];

/**
 * Decoded GeoJSON of a post (meta, then raw ACF/SCF field), or null when empty/invalid.
 */
function get_post_geojson(int $post_id): ?array {
    $value = get_post_meta($post_id, META_KEY, true);

    if (empty($value) && function_exists('get_field')) {
        // Raw value: the formatted one may contain <br>/<p> added by the textarea "New Lines" setting
        $value = get_field(META_KEY, $post_id, false);
    }

    $data = is_string($value) ? json_decode($value, true) : $value;

    return is_array($data) && in_array($data['type'] ?? null, TYPES, true) ? $data : null;
}

/**
 * Walk the GeoJSON tree and return the first non-null result of `$match` applied to a geometry.
 *
 * @param mixed                   $node  Decoded GeoJSON node.
 * @param callable(array): mixed $match Receives a geometry, returns null to keep searching.
 */
function find_geometry(mixed $node, callable $match): mixed {
    if (!is_array($node)) {
        return null;
    }

    $children = match ($node['type'] ?? '') {
        'FeatureCollection' => $node['features'] ?? [],
        'Feature' => [$node['geometry'] ?? null],
        'GeometryCollection' => $node['geometries'] ?? [],
        default => null,
    };

    if ($children === null) {
        return $match($node);
    }

    foreach ((array) $children as $child) {
        $result = find_geometry($child, $match);
        if ($result !== null) {
            return $result;
        }
    }

    return null;
}

/**
 * Whether a GeoJSON position has numeric [lng, lat] (and elevation when required).
 */
function is_position(mixed $position, bool $with_elevation = false): bool {
    return is_array($position)
        && isset($position[0], $position[1]) && is_numeric($position[0]) && is_numeric($position[1])
        && (!$with_elevation || (isset($position[2]) && is_numeric($position[2])));
}

/**
 * Positions of a (Multi)LineString as one path (MultiLineString segments are concatenated).
 *
 * @return array<int, mixed>|null Null when the geometry is not a path.
 */
function path_positions(array $geometry): ?array {
    $coordinates = (array) ($geometry['coordinates'] ?? []);

    return match ($geometry['type'] ?? '') {
        'LineString' => array_values($coordinates),
        'MultiLineString' => array_merge(...array_values(array_filter($coordinates, 'is_array'))),
        default => null,
    };
}

/**
 * First Point, as [lat, lng].
 *
 * @return array{0: float, 1: float}|null
 */
function first_point(mixed $geojson): ?array {
    return find_geometry($geojson, static function (array $geometry): ?array {
        $position = $geometry['coordinates'] ?? null;

        return ($geometry['type'] ?? '') === 'Point' && is_position($position)
            ? [(float) $position[1], (float) $position[0]]
            : null;
    });
}

/**
 * Start of the first path, as [lat, lng].
 *
 * @return array{0: float, 1: float}|null
 */
function first_path_start(mixed $geojson): ?array {
    return find_geometry($geojson, static function (array $geometry): ?array {
        $position = path_positions($geometry)[0] ?? null;

        return is_position($position) ? [(float) $position[1], (float) $position[0]] : null;
    });
}

/**
 * Positions of the first path having an elevation on all its positions, as [lng, lat, ele].
 *
 * @return array<int, array{0: float, 1: float, 2: float}>|null
 */
function elevation_line(mixed $geojson): ?array {
    return find_geometry($geojson, static function (array $geometry): ?array {
        $positions = path_positions($geometry) ?? [];
        $is_valid = count($positions) >= 2
            && count(array_filter($positions, static fn(mixed $p): bool => is_position($p, true))) === count($positions);

        return $is_valid
            ? array_map(static fn(array $p): array => [(float) $p[0], (float) $p[1], (float) $p[2]], $positions)
            : null;
    });
}

/**
 * Destination of the "View itinerary" link: first Point, otherwise start of the first path.
 *
 * @return array{0: float, 1: float}|null [lat, lng]
 */
function get_itinerary_point(int $post_id): ?array {
    $geojson = get_post_geojson($post_id);

    return first_point($geojson) ?? first_path_start($geojson);
}
