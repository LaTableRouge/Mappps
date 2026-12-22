import type { Marker as LeafletMarker } from 'leaflet'
import type { RefObject } from 'react'
import { Marker, Popup } from 'react-leaflet'

import type { GeoSearchResult, MediaPicture } from '../../../../../../src/types/map'
import Icon from './Icon'
import IconCustom from './IconCustom'

export default function MarkerSearch(data: GeoSearchResult, ref: RefObject<LeafletMarker>, haveShadow: boolean, customMarkerSearchIcon: MediaPicture) {
	const { label, x, y } = data

	return (
		<Marker
			ref={ref}
			icon={Object.keys(customMarkerSearchIcon).length ? IconCustom({ picture: customMarkerSearchIcon, haveShadow, type: 'search' }) : Icon('search', haveShadow)}
			position={[y, x]}
		>
			<Popup>
				<div>
					<strong>{label}</strong>
				</div>
			</Popup>
		</Marker>
	)
}
