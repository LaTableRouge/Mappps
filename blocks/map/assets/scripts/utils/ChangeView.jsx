import { useEffect, useState } from '@wordpress/element'
import { latLngBounds } from 'leaflet'
import { useMap } from 'react-leaflet'

import { delay } from '../../../../../src/helpers/scripts/functions'

function ChangeView({
	boundsPadding,
	canZoomToMarker,
	isMobileView,
	markerGeolocation,
	markerOffset,
	markers,
	markerSearch,
	maxMarkerZoom,
	posts = [],
	refCluster = null,
	refMarkerGeolocation,
	refMarkerSearch,
	refsMarker,
	selectedPost
}) {
	const map = useMap()

	async function zoomSmoothly(cluster = null, marker = null, popup) {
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
				parentElement.spiderfy()
			}
		}
		if (popup) {
			map.openPopup(popup)
		}
	}

	// Fit the given bounds while keeping room for the post details panel
	const fitBoundsWithOffset = (targetBounds, zoomLevel) => {
		if (isMobileView) {
			map.fitBounds(targetBounds, { paddingBottomRight: [0, markerOffset / 2], maxZoom: zoomLevel })
		} else {
			map.fitBounds(targetBounds, { paddingTopLeft: [markerOffset, 0], maxZoom: zoomLevel })
		}
	}

	const addBoundsOffset = (mapElement) => {
		fitBoundsWithOffset([mapElement.getLatLng()], canZoomToMarker ? maxMarkerZoom : map.getZoom())
	}

	// Bounds of every legacy marker and GeoJSON shape
	const computeBounds = () => {
		const allBounds = latLngBounds([])
		markers.forEach((marker) => {
			if (marker != null) {
				allBounds.extend([marker.props.position])
			}
		})
		posts.forEach((post) => {
			if (post.meta?.geojsonBounds?.isValid()) {
				allBounds.extend(post.meta.geojsonBounds)
			}
		})
		return allBounds
	}

	async function openPopup(marker) {
		await delay(300)

		if (marker && marker._popup) {
			marker.openPopup()
		}
	}

	async function zoomOntoMarker() {
		await delay(300)

		refsMarker.current.forEach((markerRef) => {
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

	const [bounds, setBounds] = useState(computeBounds)

	useEffect(() => {
		map.invalidateSize()
	}, [map])

	useEffect(() => {
		if (posts.length) {
			setBounds(computeBounds())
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
		if (Object.keys(selectedPost).length) {
			const selectedMarker = refsMarker.current?.find((markerRef) => {
				return markerRef.current && markerRef.current.options.data.id === selectedPost.id
			})
			if (selectedMarker) {
				addBoundsOffset(selectedMarker.current)

				zoomOntoMarker()
				return
			}

			// Post displayed only through its GeoJSON shapes: fit onto them
			const shapeBounds = posts.find((post) => post.id === selectedPost.id)?.meta?.geojsonBounds
			if (shapeBounds?.isValid()) {
				fitBoundsWithOffset(shapeBounds, maxMarkerZoom)
			}
		} else if (bounds.isValid()) {
			map.fitBounds(bounds, { padding: [boundsPadding, boundsPadding] })
		}
	}, [selectedPost])

	return null
}

export default ChangeView
