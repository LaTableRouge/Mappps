import { useEffect, useState } from '@wordpress/element'
import { latLngBounds, type LatLngExpression, type Marker as LeafletMarker, type Popup } from 'leaflet'
import type { ReactElement, RefObject } from 'react'
import { useMap } from 'react-leaflet'

import { delay } from '../../../../../src/helpers/scripts/functions'
import type { MarkerClusterInstance, PostMarker, SelectedPost } from '../../../../../src/types/map'

type ChangeViewProps = {
	boundsPadding: number
	canZoomToMarker: boolean
	isMobileView: boolean
	markerGeolocation: ReactElement | null
	markerOffset: number
	markers: ReactElement<{ position: LatLngExpression }>[]
	markerSearch: ReactElement | null
	maxMarkerZoom: number
	refCluster?: RefObject<MarkerClusterInstance> | null
	refMarkerGeolocation: RefObject<LeafletMarker>
	refMarkerSearch: RefObject<LeafletMarker>
	refsMarker: RefObject<RefObject<PostMarker>[]>
	selectedPost: SelectedPost
}

// Leaflet keeps the bound popup in the private `_popup` property
type MarkerWithPopup = LeafletMarker & { _popup?: Popup }

function ChangeView({
	boundsPadding,
	canZoomToMarker,
	isMobileView,
	markerGeolocation,
	markerOffset,
	markers,
	markerSearch,
	maxMarkerZoom,
	refCluster = null,
	refMarkerGeolocation,
	refMarkerSearch,
	refsMarker,
	selectedPost
}: ChangeViewProps): null {
	const map = useMap()

	async function zoomSmoothly(cluster: MarkerClusterInstance | null = null, marker: PostMarker | null = null, popup?: Popup) {
		if (cluster && marker) {
			if (canZoomToMarker) {
				await cluster.zoomToShowLayer(marker, () => {
					// Fix the cluster offset, but it's a bit clunky
					// const cluster = e.cluster
					// if (cluster) {
					//   addBoundsOffset(cluster)
					// }
				})

				await delay(300)
			} else {
				const parentElement = cluster.getVisibleParent(marker)
				parentElement?.spiderfy()
			}
		}
		if (popup) {
			map.openPopup(popup)
		}
	}

	const addBoundsOffset = (mapElement: LeafletMarker) => {
		const zoomLevel = canZoomToMarker ? maxMarkerZoom : map.getZoom()

		if (isMobileView) {
			map.fitBounds(latLngBounds([mapElement.getLatLng()]), { paddingBottomRight: [0, markerOffset / 2], maxZoom: zoomLevel })
		} else {
			map.fitBounds(latLngBounds([mapElement.getLatLng()]), { paddingTopLeft: [markerOffset, 0], maxZoom: zoomLevel })
		}
	}

	async function openPopup(marker: MarkerWithPopup) {
		await delay(300)

		if (marker && marker._popup) {
			marker.openPopup()
		}
	}

	async function zoomOntoMarker() {
		await delay(300)

		refsMarker.current?.forEach((markerRef) => {
			const marker = markerRef.current
			if (marker) {
				const popup = marker._popup
				if (marker.options.data.id === selectedPost.id) {
					if (refCluster && refCluster.current) {
						const cluster = refCluster.current
						const parentElement = cluster.getVisibleParent(marker)
						if (parentElement) {
							if (!parentElement._preSpiderfyLatlng && parentElement._childCount) {
								zoomSmoothly(cluster, marker, popup)
							} else {
								zoomSmoothly(null, null, popup)
							}
						}
					} else {
						zoomSmoothly(null, null, popup)
					}
				}
			}
		})
	}

	const [bounds, setBounds] = useState(() => {
		const markerBounds = latLngBounds([])
		if (markers.length) {
			markers.forEach((marker) => {
				if (marker != null) {
					markerBounds.extend(latLngBounds([marker.props.position]))
				}
			})
		}
		return markerBounds
	})

	useEffect(() => {
		map.invalidateSize()
	}, [map])

	const markerBounds = latLngBounds([])

	useEffect(() => {
		if (markers.length) {
			markers.forEach((marker) => {
				if (marker != null) {
					markerBounds.extend(latLngBounds([marker.props.position]))
				}
			})
			setBounds(markerBounds)
		}
	}, [markers])

	useEffect(() => {
		if (refMarkerGeolocation.current) {
			const marker = refMarkerGeolocation.current
			map.setView(marker.getLatLng(), maxMarkerZoom)
			openPopup(marker)
		}
	}, [markerGeolocation])

	useEffect(() => {
		if (refMarkerSearch.current) {
			const marker = refMarkerSearch.current
			map.setView(marker.getLatLng(), maxMarkerZoom)
			openPopup(marker)
		}
	}, [markerSearch])

	useEffect(() => {
		if (refsMarker.current && refsMarker.current.length && Object.keys(selectedPost).length) {
			const selectedMarkerRef = refsMarker.current.find((markerRef) => {
				return markerRef.current && markerRef.current.options.data.id === selectedPost.id
			})
			const selectedMarker = selectedMarkerRef?.current
			if (selectedMarker) {
				addBoundsOffset(selectedMarker)

				zoomOntoMarker()
			}
		} else {
			map.fitBounds(bounds, { padding: [boundsPadding, boundsPadding] })
		}
	}, [selectedPost])

	return null
}

export default ChangeView
