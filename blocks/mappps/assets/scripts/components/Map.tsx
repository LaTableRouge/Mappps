import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css'
import 'leaflet-defaulticon-compatibility'
import 'leaflet/dist/leaflet.css'
import 'leaflet-gesture-handling/dist/leaflet-gesture-handling.css'
import '../../../../../src/helpers/scripts/leaflet.markercluster/dist/MarkerCluster.css'

import { useMemo, useRef, useState } from '@wordpress/element'
import type { LatLngExpression, Marker as LeafletMarker } from 'leaflet'
import type { MutableRefObject, RefObject } from 'react'
import { MapContainer } from 'react-leaflet'

import TileLayers from '../../../../../src/helpers/scripts/TileLayers'
import type { GeolocationCoordinates, GeoSearchResult, MarkerClusterInstance, PostMarker, SelectedSearchResult } from '../../../../../src/types/map'
import type { LegacyPost, SelectedLegacyPost } from '../types'
import ChangeView from '../utils/ChangeView'
import MapControls from './map/MapControls'
import MarkerCluster from './map/MarkerCluster'
import MarkerGeolocation from './map/MarkerGeolocation'
import Markers from './map/Markers'
import MarkerSearch from './map/MarkerSearch'

type MapProps = {
	boundsPadding: number
	canZoomToMarker: boolean
	cluster: boolean
	clusterSize: string
	displaySearch: boolean
	inEditor: boolean
	isGeolocated: boolean
	isMobileView: boolean
	limitedSearch: boolean
	markerOffset: number
	markerRefs: MutableRefObject<RefObject<PostMarker>[]>
	markerShadow: boolean
	markerSize: string
	maxMarkerZoom: number
	maxZoom: number
	mobileIsMapDisplayed: boolean
	postRefs: MutableRefObject<RefObject<HTMLElement>[]>
	posts: LegacyPost[]
	selectedPost: SelectedLegacyPost
	selectedSearchResult: SelectedSearchResult
	selectedTiles: string
	setFiltersOpen: (isOpen: boolean) => void
	setSelectedPost: (post: SelectedLegacyPost) => void
	setSelectedSearchResult: (result: SelectedSearchResult) => void
}

const Map = ({
	boundsPadding,
	canZoomToMarker,
	cluster,
	clusterSize,
	displaySearch,
	inEditor,
	isGeolocated,
	isMobileView,
	limitedSearch,
	markerOffset,
	markerRefs,
	markerShadow,
	markerSize,
	maxMarkerZoom,
	maxZoom,
	mobileIsMapDisplayed,
	postRefs,
	posts,
	selectedPost,
	selectedSearchResult,
	selectedTiles,
	setFiltersOpen,
	setSelectedPost,
	setSelectedSearchResult
}: MapProps) => {
	const clusterRef = useRef<MarkerClusterInstance>(null)

	const markers = Markers(posts, markerSize, markerRefs, postRefs, setSelectedPost, selectedPost, setFiltersOpen, markerShadow)

	const markerGroup = useMemo(() => {
		return cluster ? MarkerCluster(markers, clusterSize, clusterRef, markerShadow, canZoomToMarker) : markers
	}, [markers])

	const refMarkerGeolocation = useRef<LeafletMarker>(null)
	const [geolocationCoordinates, setGeolocationCoordinates] = useState<GeolocationCoordinates>({})
	const markerGeolocationMemo = useMemo(() => {
		if (isGeolocated && Object.keys(geolocationCoordinates).length) {
			return MarkerGeolocation(geolocationCoordinates as LatLngExpression, refMarkerGeolocation, markerShadow)
		} else {
			return null
		}
	}, [geolocationCoordinates])

	const refMarkerSearch = useRef<LeafletMarker>(null)
	const markerSearchMemo = useMemo(() => {
		if (displaySearch && !limitedSearch && Object.keys(selectedSearchResult).length) {
			// Non-empty: a geosearch result
			return MarkerSearch(selectedSearchResult as GeoSearchResult, refMarkerSearch, markerShadow)
		} else {
			return null
		}
	}, [selectedSearchResult])

	return (
		<div className="mappps__leaflet" data-map-shown={mobileIsMapDisplayed}>
			<MapContainer doubleClickZoom={false} maxZoom={maxZoom} scrollWheelZoom={false} zoomControl={false} zoomSnap={0.1}>
				<ChangeView
					boundsPadding={boundsPadding}
					canZoomToMarker={canZoomToMarker}
					isMobileView={isMobileView}
					markerGeolocation={markerGeolocationMemo}
					markerOffset={markerOffset}
					markers={markers}
					markerSearch={markerSearchMemo}
					maxMarkerZoom={maxMarkerZoom}
					refCluster={clusterRef}
					refMarkerGeolocation={refMarkerGeolocation}
					refMarkerSearch={refMarkerSearch}
					refsMarker={markerRefs}
					selectedPost={selectedPost}
				/>

				<TileLayers inEditor={inEditor} selectedMapTiles={selectedTiles} />

				<MapControls
					geolocationCoordinates={geolocationCoordinates}
					isGeolocated={isGeolocated}
					setGeolocationCoordinates={setGeolocationCoordinates}
					setSelectedPost={setSelectedPost}
					setSelectedSearchResult={setSelectedSearchResult}
				/>

				{/* Posts markers */}
				{markerGroup}

				{/* Geolocation marker */}
				{markerGeolocationMemo}

				{/* Search marker */}
				{markerSearchMemo}
			</MapContainer>
		</div>
	)
}

export default Map
