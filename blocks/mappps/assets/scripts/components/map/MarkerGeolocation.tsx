import { __ } from '@wordpress/i18n'
import type { LatLngExpression, Marker as LeafletMarker } from 'leaflet'
import type { RefObject } from 'react'
import { Marker, Popup } from 'react-leaflet'

import Icon from './Icon'

export default function MarkerGeolocation(coordinates: LatLngExpression, ref: RefObject<LeafletMarker>, haveShadow: boolean) {
	return (
		<Marker ref={ref} icon={Icon('geolocation', haveShadow)} position={coordinates}>
			<Popup>
				<div>
					<strong>{__('You are here', 'mappps')}</strong>
				</div>
			</Popup>
		</Marker>
	)
}
