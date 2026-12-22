import type { LatLngTuple } from 'leaflet'
import type { ComponentType, MutableRefObject, RefAttributes, RefObject } from 'react'
import { Marker, type MarkerProps } from 'react-leaflet'

import type { PostMarker } from '../../../../../../src/types/map'
import type { LegacyPost, SelectedLegacyPost } from '../../types'
import Icon from './Icon'

// react-leaflet forwards unknown props as Leaflet options: the post ends up in `marker.options.data`
const PostDataMarker = Marker as unknown as ComponentType<MarkerProps & { data: LegacyPost } & RefAttributes<PostMarker>>

export default function Markers(
	posts: LegacyPost[],
	size: string,
	markerRefs: MutableRefObject<RefObject<PostMarker>[]>,
	postRefs: MutableRefObject<RefObject<HTMLElement>[]>,
	setSelectedPost: (post: SelectedLegacyPost) => void,
	selectedPost: SelectedLegacyPost,
	setFiltersOpen: (isOpen: boolean) => void,
	haveShadow: boolean
) {
	return posts.map((post, index) => {
		const isSelected = selectedPost.id === post.id

		return (
			<PostDataMarker
				key={index}
				ref={markerRefs.current[index]}
				data={post}
				eventHandlers={{
					click: () => {
						if (post !== selectedPost) {
							// Close the filters
							setFiltersOpen(false)
							setSelectedPost(post)

							// Scroll the sidebar
							const associatedPost = postRefs.current[index]
							if (associatedPost.current) {
								const target = associatedPost.current
								const parent = associatedPost.current.parentNode as HTMLElement
								parent.scroll({ top: target.offsetTop - parent.offsetTop, behavior: 'smooth' })
							}
						}
					}
				}}
				icon={Icon('', haveShadow, size, false, isSelected)}
				position={[post.meta.lat, post.meta.lng] as LatLngTuple}
			/>
		)
	})
}
