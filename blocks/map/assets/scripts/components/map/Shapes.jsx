import { Fragment } from '@wordpress/element'
import L from 'leaflet'
import { GeoJSON, Marker } from 'react-leaflet'

import { positionKey } from '../../../../../../src/helpers/scripts/geojson'
import { getMarkerIcon } from './Markers'

// Only these GeoJSON `properties` are forwarded to Leaflet as path options
const STYLE_PROPERTIES = ['color', 'weight', 'opacity', 'fillColor', 'fillOpacity', 'dashArray']
const LINE_TYPES = ['LineString', 'MultiLineString']

const pickStyle = (properties = {}) =>
	STYLE_PROPERTIES.reduce((style, key) => (properties[key] !== undefined && properties[key] !== null ? { ...style, [key]: properties[key] } : style), {})

/**
 * Leaflet path options of a feature. Without explicit color, the marker color CSS variable is applied via class names.
 */
const getFeatureStyle = (feature, isSelected) => {
	const properties = feature?.properties || {}
	const style = pickStyle(properties)
	const isLine = LINE_TYPES.includes(feature?.geometry?.type)
	const classNames = ['mappps-shape']

	if (!style.color) classNames.push('mappps-shape--default-stroke')
	if (!style.fillColor && !isLine) classNames.push('mappps-shape--default-fill')
	if (isSelected) classNames.push('mappps-shape--active')

	const weight = Number(style.weight ?? 3)

	return {
		...style,
		weight: isSelected ? weight + 2 : weight,
		fillOpacity: isSelected ? Math.min(Number(style.fillOpacity ?? 0.2) + 0.2, 1) : Number(style.fillOpacity ?? 0.2),
		className: classNames.join(' ')
	}
}

export default function Shapes({ customMarkerIcon, haveShadow, posts, selectedPost, setSelectedPost, size, useIndividualMarkerPictures = false }) {
	return posts.map((post) => {
		const { geojson, pathMarkers = [] } = post.meta || {}
		if (!geojson) return null

		const isSelected = selectedPost.id === post.id
		const handleClick = () => !isSelected && setSelectedPost(post)
		const markerIcon = () => getMarkerIcon({ customMarkerIcon, haveShadow, isSelected, post, size, useIndividualMarkerPictures })

		// Points: circle when a radius (meters) is given, marker otherwise
		const pointToLayer = (feature, latlng) => {
			const radius = Number(feature.properties?.radius)
			if (radius > 0) {
				return L.circle(latlng, { ...getFeatureStyle(feature, isSelected), radius })
			}

			return L.marker(latlng, { data: post, icon: markerIcon() })
		}

		return (
			<Fragment key={post.id}>
				<GeoJSON
					// <GeoJSON> ignores prop updates: re-mount on selection change (styles/icons depend on it)
					key={`${post.id}-${isSelected ? 1 : 0}`}
					data={geojson}
					eventHandlers={{ click: handleClick }}
					pointToLayer={pointToLayer}
					style={(feature) => getFeatureStyle(feature, isSelected)}
				/>

				{/* Start/end markers of the paths (only one when both are at the exact same position) */}
				{pathMarkers.map((position) => (
					<Marker key={`${post.id}-${positionKey(position)}-${isSelected ? 1 : 0}`} data={post} eventHandlers={{ click: handleClick }} icon={markerIcon()} position={position} />
				))}
			</Fragment>
		)
	})
}
