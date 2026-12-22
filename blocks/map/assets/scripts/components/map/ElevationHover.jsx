import { useEffect, useState } from '@wordpress/element'
import { CircleMarker } from 'react-leaflet'

// Must match the event dispatched by blocks/elevation-profile/assets/view.js
const HOVER_EVENT = 'mppps-elevationHover'

/**
 * Dot following the position hovered on an elevation profile (post details panel).
 */
export default function ElevationHover({ blockId }) {
	const [position, setPosition] = useState(null)

	useEffect(() => {
		const handleHover = (e) => {
			const { elevationHover, id } = e.detail || {}
			if (id !== blockId) return

			const { lat, lng } = elevationHover || {}
			setPosition(Number.isFinite(lat) && Number.isFinite(lng) ? [lat, lng] : null)
		}

		document.addEventListener(HOVER_EVENT, handleHover)
		return () => document.removeEventListener(HOVER_EVENT, handleHover)
	}, [blockId])

	if (!position) return null

	return <CircleMarker center={position} className="elevation-hover" interactive={false} radius={6} />
}
