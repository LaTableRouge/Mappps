import { __ } from '@wordpress/i18n'
import type { LocationEvent } from 'leaflet'
import type { MouseEvent } from 'react'
import { useMap } from 'react-leaflet'

import type { GeolocationCoordinates, SelectedPost, SelectedSearchResult } from '../../../../../../src/types/map'

type MapControlsProps = {
	geolocationCoordinates: GeolocationCoordinates
	isGeolocated: boolean
	setGeolocationCoordinates: (coordinates: GeolocationCoordinates) => void
	setSelectedPost: (post: SelectedPost) => void
	setSelectedSearchResult: (result: SelectedSearchResult) => void
}

type ControlEvent = MouseEvent<HTMLAnchorElement>

export default function MapControls({ geolocationCoordinates, isGeolocated, setGeolocationCoordinates, setSelectedPost, setSelectedSearchResult }: MapControlsProps) {
	const map = useMap()

	const handleZoomIn = (e: ControlEvent) => {
		e.preventDefault()
		map.zoomIn()
	}

	const handleZoomOut = (e: ControlEvent) => {
		e.preventDefault()
		map.zoomOut()
	}

	const handleReset = (e: ControlEvent) => {
		e.preventDefault()
		// Set selected post to trigger the fitbound inside the ChangeView function
		setSelectedPost({})

		// Remove geolocation & searchMarker
		setGeolocationCoordinates({})
		setSelectedSearchResult({})
	}

	const handleGeolocation = (e: ControlEvent) => {
		e.preventDefault()
		if (Object.keys(geolocationCoordinates).length) {
			setGeolocationCoordinates({})
		} else {
			map.locate().on('locationfound', (e: LocationEvent) => {
				setGeolocationCoordinates(e.latlng)
			})
		}
	}

	return (
		<div className="leaflet-control-container">
			<div className="leaflet-top leaflet-left" />
			<div className="leaflet-top leaflet-right">
				<div className="leaflet-control-zoom leaflet-bar leaflet-control">
					<a
						aria-disabled="false"
						aria-label={__('Zoom in', 'mappps')}
						className="leaflet-control-zoom-in"
						href="#"
						role="button"
						title={__('Zoom in', 'mappps')}
						onClick={handleZoomIn}
					>
						<span aria-hidden="true" className="icon-mappps-plus" />
					</a>
					<a
						aria-disabled="false"
						aria-label={__('Zoom out', 'mappps')}
						className="leaflet-control-zoom-out"
						href="#"
						role="button"
						title={__('Zoom out', 'mappps')}
						onClick={handleZoomOut}
					>
						<span aria-hidden="true" className="icon-mappps-minus" />
					</a>
					<a
						aria-disabled="false"
						aria-label={__('Reset view', 'mappps')}
						className="leaflet-control-reset"
						href="#"
						role="button"
						title={__('Reset view', 'mappps')}
						onClick={handleReset}
					>
						<span aria-hidden="true" className="icon-mappps-refresh" />
					</a>
					{isGeolocated && (
						<a
							aria-disabled="false"
							aria-label={__('Find your position', 'mappps')}
							className="leaflet-control-geolocation"
							href="#"
							role="button"
							title={__('Find your position', 'mappps')}
							onClick={handleGeolocation}
						>
							<span aria-hidden="true" className="icon-mappps-geolocation" />
						</a>
					)}
				</div>
			</div>
			<div className="leaflet-bottom leaflet-left" />
			<div className="leaflet-bottom leaflet-right" />
		</div>
	)
}
