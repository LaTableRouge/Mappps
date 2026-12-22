import type { Marker as LeafletMarker } from 'leaflet'
import type { RefObject } from 'react'
import { Marker, Popup } from 'react-leaflet'

import type { GeoSearchResult } from '../../../../../../src/types/map'
import Icon from './Icon'

export default function MarkerSearch(data: GeoSearchResult, ref: RefObject<LeafletMarker>, haveShadow: boolean) {
	return (
		<Marker ref={ref} icon={Icon('search', haveShadow)} position={[data.y, data.x]}>
			<Popup>
				<div>
					<strong>{data.label}</strong>
				</div>
			</Popup>
		</Marker>
	)
}
