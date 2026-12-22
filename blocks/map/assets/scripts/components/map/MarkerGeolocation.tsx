import { __ } from '@wordpress/i18n'
import type { LatLngExpression, Marker as LeafletMarker } from 'leaflet'
import type { RefObject } from 'react'
import { Marker, Popup } from 'react-leaflet'

import type { MediaPicture } from '../../../../../../src/types/map'
import Icon from './Icon'
import IconCustom from './IconCustom'

export default function MarkerGeolocation(coordinates: LatLngExpression, ref: RefObject<LeafletMarker>, haveShadow: boolean, customMarkerGeolocationIcon: MediaPicture) {
	return (
		<Marker
			ref={ref}
			icon={
				Object.keys(customMarkerGeolocationIcon).length ? IconCustom({ picture: customMarkerGeolocationIcon, haveShadow, type: 'geolocation' }) : Icon('geolocation', haveShadow)
			}
			position={coordinates}
		>
			<Popup>
				<div>
					<strong>{__('You are here', 'mappps')}</strong>
				</div>
			</Popup>
		</Marker>
	)
}
