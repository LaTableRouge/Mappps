import type { LatLngTuple } from 'leaflet'
import type { ComponentType, MutableRefObject, RefAttributes, RefObject } from 'react'
import { Marker, type MarkerProps } from 'react-leaflet'

import type { MapPost, MediaPicture, PostMarker, SelectedPost } from '../../../../../../src/types/map'
import Icon from './Icon'
import IconCustom from './IconCustom'

// react-leaflet forwards unknown props as Leaflet options: the post ends up in `marker.options.data`
const PostDataMarker = Marker as unknown as ComponentType<MarkerProps & { data: MapPost } & RefAttributes<PostMarker>>

type MarkersOptions = {
	customMarkerIcon: MediaPicture
	haveShadow: boolean
	markerRefs: MutableRefObject<RefObject<PostMarker>[]>
	posts: MapPost[]
	selectedPost: SelectedPost
	setSelectedPost: (post: SelectedPost) => void
	size: string
	useIndividualMarkerPictures?: boolean
}

export default function Markers({ customMarkerIcon, haveShadow, markerRefs, posts, selectedPost, setSelectedPost, size, useIndividualMarkerPictures = false }: MarkersOptions) {
	const handleMarkerClick = (post: MapPost, isSelected: boolean) => {
		if (!isSelected) {
			setSelectedPost(post)
		}
	}

	return posts.map((post, index) => {
		const { id, meta } = post
		const isSelected = selectedPost.id === id
		const position = [meta.lat, meta.lng] as LatLngTuple

		let markerPicture: MediaPicture | null = null
		try {
			markerPicture = JSON.parse(post.meta?.mappps_marker || 'null')
		} catch (error) {
			console.error('Error parsing marker picture:', error)
			markerPicture = null
		}

		let iconComponent
		if (useIndividualMarkerPictures && markerPicture) {
			// Use individual marker picture
			iconComponent = IconCustom({
				picture: markerPicture,
				haveShadow,
				markerSize: size,
				isSelected
			})
		} else if (Object.keys(customMarkerIcon).length) {
			// Use global marker icon
			iconComponent = IconCustom({
				picture: customMarkerIcon,
				haveShadow,
				markerSize: size,
				isSelected
			})
		} else {
			// Use default icon
			iconComponent = Icon('', haveShadow, size, false, isSelected)
		}

		return (
			<PostDataMarker
				key={index}
				ref={markerRefs.current[index]}
				data={post}
				eventHandlers={{
					click: () => handleMarkerClick(post, isSelected)
				}}
				icon={iconComponent}
				position={position}
			/>
		)
	})
}
