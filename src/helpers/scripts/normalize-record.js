import { getGeojsonBounds, getPathMarkers, parseGeojson } from './geojson'

/**
 * Normalize a REST record: resolve coordinates (meta > mappps_* meta > ACF), marker picture and GeoJSON shapes.
 * GeoJSON bounds and path markers are computed once here instead of on every map render.
 *
 * @param {Object} record REST record.
 * @return {Object} A new record with a normalized `meta` object.
 */
export const normalizeRecord = (record) => {
	const meta = { ...(record.meta || {}) }
	const acf = record.acf || {}

	if ((!meta.lat || !meta.lng) && meta.mappps_lat && meta.mappps_lng) {
		meta.lat = Number(meta.mappps_lat)
		meta.lng = Number(meta.mappps_lng)
	}

	if ((!meta.lat || !meta.lng) && acf.mappps_lat && acf.mappps_lng) {
		meta.lat = Number(acf.mappps_lat)
		meta.lng = Number(acf.mappps_lng)
	}

	if (!meta.mappps_marker && acf.mappps_marker) {
		meta.mappps_marker = acf.mappps_marker
	}

	meta.geojson = parseGeojson(meta.mappps_geojson || acf.mappps_geojson)
	meta.geojsonBounds = meta.geojson ? getGeojsonBounds(meta.geojson) : null
	meta.pathMarkers = meta.geojson ? getPathMarkers(meta.geojson, meta.lat, meta.lng) : []

	return { ...record, meta }
}

/**
 * Whether a normalized record can be displayed on the map.
 *
 * @param {Object} record Normalized record.
 * @return {boolean}
 */
export const hasLocation = (record) => Boolean((record.meta?.lat && record.meta?.lng) || record.meta?.geojson)
