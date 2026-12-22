import { Marker } from 'react-leaflet'

import Icon from './Icon'
import IconCustom from './IconCustom'

const parseMarkerPicture = (value) => {
	if (!value) return null
	if (typeof value === 'object') return value

	try {
		return JSON.parse(value)
	} catch (error) {
		console.error('Error parsing marker picture:', error)
		return null
	}
}

/**
 * Build the marker icon of a post (individual picture > global picture > default icon).
 */
export const getMarkerIcon = ({ customMarkerIcon, haveShadow, isSelected, post, size, useIndividualMarkerPictures = false }) => {
	const markerPicture = parseMarkerPicture(post.meta?.mappps_marker)

	if (useIndividualMarkerPictures && markerPicture) {
		return IconCustom({ picture: markerPicture, haveShadow, markerSize: size, isSelected })
	}

	if (Object.keys(customMarkerIcon).length) {
		return IconCustom({ picture: customMarkerIcon, haveShadow, markerSize: size, isSelected })
	}

	return Icon('', haveShadow, size, false, isSelected)
}

export default function Markers({ customMarkerIcon, haveShadow, markerRefs, posts, selectedPost, setSelectedPost, size, useIndividualMarkerPictures = false }) {
	const handleMarkerClick = (post, isSelected) => {
		if (!isSelected) {
			setSelectedPost(post)
		}
	}

	return posts.map((post, index) => {
		const { id, meta } = post

		// Posts displayed only through their GeoJSON shapes have no legacy marker
		if (!meta?.lat || !meta?.lng) return null

		const isSelected = selectedPost.id === id

		return (
			<Marker
				key={index}
				ref={markerRefs.current[index]}
				data={post}
				eventHandlers={{
					click: () => handleMarkerClick(post, isSelected)
				}}
				icon={getMarkerIcon({ customMarkerIcon, haveShadow, isSelected, post, size, useIndividualMarkerPictures })}
				position={[meta.lat, meta.lng]}
			/>
		)
	})
}
