import { latLng, latLngBounds } from 'leaflet'

const GEOJSON_TYPES = ['FeatureCollection', 'Feature', 'Point', 'MultiPoint', 'LineString', 'MultiLineString', 'Polygon', 'MultiPolygon', 'GeometryCollection']

/**
 * Parse a GeoJSON value (string from meta, or already-decoded object from ACF).
 *
 * @param {unknown} value Raw value.
 * @return {Object|null} The GeoJSON object, or null when empty/invalid.
 */
export const parseGeojson = (value) => {
	if (!value) return null

	let data = value
	if (typeof value === 'string') {
		try {
			data = JSON.parse(value)
		} catch (error) {
			console.warn('Mappps: invalid GeoJSON in "mappps_geojson" field.', error)
			return null
		}
	}

	return data && typeof data === 'object' && GEOJSON_TYPES.includes(data.type) ? data : null
}

/**
 * List the features of any GeoJSON object.
 *
 * @param {Object} geojson GeoJSON object.
 * @return {Object[]}
 */
const toFeatures = (geojson) => {
	if (!geojson) return []
	if (geojson.type === 'FeatureCollection') return (geojson.features || []).flatMap(toFeatures)
	if (geojson.type === 'Feature') return geojson.geometry ? [geojson] : []
	if (geojson.type === 'GeometryCollection') return (geojson.geometries || []).flatMap(toFeatures)

	return [{ type: 'Feature', geometry: geojson, properties: {} }]
}

/**
 * List every geometry with its feature properties (GeometryCollections flattened).
 *
 * @param {Object} geojson GeoJSON object.
 * @return {Array<{geometry: Object, properties: Object}>}
 */
const toGeometries = (geojson) =>
	toFeatures(geojson).flatMap(({ geometry, properties }) =>
		(geometry.type === 'GeometryCollection' ? geometry.geometries || [] : [geometry]).map((item) => ({ geometry: item, properties: properties || {} }))
	)

/**
 * Flatten nested GeoJSON coordinates into a list of [lng, lat] positions.
 *
 * @param {Array} coordinates GeoJSON coordinates.
 * @return {Array[]}
 */
const flattenPositions = (coordinates) => {
	if (!Array.isArray(coordinates) || !coordinates.length) return []
	if (typeof coordinates[0] === 'number') return [coordinates]

	return coordinates.flatMap(flattenPositions)
}

const isPosition = (position) => Array.isArray(position) && Number.isFinite(Number(position[0])) && Number.isFinite(Number(position[1]))

// GeoJSON [lng, lat] -> Leaflet [lat, lng]
const toLatLng = (position) => [Number(position[1]), Number(position[0])]

const getRadius = (properties) => Number(properties.radius) || 0

/**
 * Bounds of a GeoJSON object (circle radius included).
 *
 * @param {Object} geojson GeoJSON object.
 * @return {L.LatLngBounds} Bounds (invalid when empty).
 */
export const getGeojsonBounds = (geojson) => {
	const bounds = latLngBounds([])

	toGeometries(geojson).forEach(({ geometry, properties }) => {
		const radius = geometry.type === 'Point' ? getRadius(properties) : 0

		flattenPositions(geometry.coordinates)
			.filter(isPosition)
			.forEach((position) => {
				const point = latLng(toLatLng(position))
				bounds.extend(radius > 0 ? point.toBounds(radius * 2) : point)
			})
	})

	return bounds
}

/**
 * Stable key of a [lat, lng] position (6 decimals, ~0.1 m): "exact match" comparison without float noise.
 *
 * @param {number[]} position [lat, lng].
 * @return {string}
 */
export const positionKey = ([lat, lng]) => `${Number(lat).toFixed(6)},${Number(lng).toFixed(6)}`

/**
 * Start and end of every path (a MultiLineString is one path: first segment start, last segment end).
 *
 * @param {Object} geojson GeoJSON object.
 * @return {number[][]} [lat, lng] positions.
 */
const getPathEndpoints = (geojson) =>
	toGeometries(geojson).flatMap(({ geometry }) => {
		const segments = { LineString: [geometry.coordinates], MultiLineString: geometry.coordinates }[geometry.type] || []
		const positions = segments.filter(Array.isArray).flat().filter(isPosition)

		return positions.length ? [toLatLng(positions[0]), toLatLng(positions[positions.length - 1])] : []
	})

/**
 * Positions of the Point/MultiPoint features displayed as markers (circles, with a radius, excluded).
 *
 * @param {Object} geojson GeoJSON object.
 * @return {number[][]} [lat, lng] positions.
 */
const getPointMarkers = (geojson) =>
	toGeometries(geojson).flatMap(({ geometry, properties }) => {
		if (getRadius(properties) > 0) return []
		if (geometry.type === 'Point') return isPosition(geometry.coordinates) ? [toLatLng(geometry.coordinates)] : []
		if (geometry.type === 'MultiPoint') return (geometry.coordinates || []).filter(isPosition).map(toLatLng)

		return []
	})

/**
 * Markers to add at the start/end of the paths, skipping positions already holding a marker
 * (GeoJSON Point, legacy lat/lng or a previous path marker: a closed loop gets a single marker).
 *
 * @param {Object}      geojson GeoJSON object.
 * @param {number|null} lat     Legacy marker latitude.
 * @param {number|null} lng     Legacy marker longitude.
 * @return {number[][]} [lat, lng] positions.
 */
export const getPathMarkers = (geojson, lat = null, lng = null) => {
	const taken = new Set(getPointMarkers(geojson).map(positionKey))
	if (lat && lng) taken.add(positionKey([lat, lng]))

	return getPathEndpoints(geojson).filter((position) => {
		const key = positionKey(position)
		if (taken.has(key)) return false

		taken.add(key)
		return true
	})
}
