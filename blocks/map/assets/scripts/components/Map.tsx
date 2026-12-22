import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css'
import 'leaflet-defaulticon-compatibility'
import 'leaflet/dist/leaflet.css'
import 'leaflet-gesture-handling/dist/leaflet-gesture-handling.css'
import '../../../../../src/helpers/scripts/leaflet.markercluster/dist/MarkerCluster.css'

import { createRef, useMemo, useRef, useState } from '@wordpress/element'
import type { LatLngExpression, Marker as LeafletMarker } from 'leaflet'
import type { RefObject } from 'react'
import { MapContainer } from 'react-leaflet'

import type {
	GeolocationCoordinates,
	GeoSearchResult,
	MapPost,
	MarkerClusterInstance,
	MediaPicture,
	PostMarker,
	SelectedPost,
	SelectedSearchResult
} from '../../../../../src/types/map'
import ChangeView from '../utils/ChangeView'
import MapControls from './map/MapControls'
import MarkerCluster from './map/MarkerCluster'
import MarkerGeolocation from './map/MarkerGeolocation'
import Markers from './map/Markers'
import MarkerSearch from './map/MarkerSearch'
import Tiles from './map/Tiles'

type MapProps = {
	boundsPadding: number
	canZoomToMarker: boolean
	cluster: boolean
	clusterSize: string
	customMarkerClusterIcon: MediaPicture
	customMarkerGeolocationIcon: MediaPicture
	customMarkerIcon: MediaPicture
	customMarkerSearchIcon: MediaPicture
	inEditor: boolean
	isGeolocated: boolean
	isMobileView: boolean
	markerOffset?: number
	markerShadow: boolean
	markerSize: string
	maxMarkerZoom: number
	maxZoom: number
	posts: MapPost[]
	selectedPost: SelectedPost
	selectedSearchResult: SelectedSearchResult
	selectedTiles: string
	setSelectedPost: (post: SelectedPost) => void
	setSelectedSearchResult: (result: SelectedSearchResult) => void
	useIndividualMarkerPictures: boolean
}

const MAP_DEFAULTS = {
	doubleClickZoom: false,
	scrollWheelZoom: false,
	zoomControl: false,
	zoomSnap: 0.1
}

export default function Map({
	boundsPadding,
	canZoomToMarker,
	cluster,
	clusterSize,
	customMarkerClusterIcon,
	customMarkerGeolocationIcon,
	customMarkerIcon,
	customMarkerSearchIcon,
	inEditor,
	isGeolocated,
	isMobileView,
	markerOffset = 0,
	markerShadow,
	markerSize,
	maxMarkerZoom,
	maxZoom,
	posts,
	selectedPost,
	selectedSearchResult,
	selectedTiles,
	setSelectedPost,
	setSelectedSearchResult,
	useIndividualMarkerPictures
}: MapProps) {
	const clusterRef = useRef<MarkerClusterInstance>(null)
	const markerRefs = useRef<RefObject<PostMarker>[]>([])
	markerRefs.current = posts.map((_, i) => markerRefs.current[i] ?? createRef<PostMarker>())

	const markers = Markers({
		posts,
		markerRefs,
		size: markerSize,
		selectedPost,
		setSelectedPost,
		haveShadow: markerShadow,
		customMarkerIcon,
		useIndividualMarkerPictures
	})
	const markerGroup = useMemo(() => {
		return cluster
			? MarkerCluster({
					markers,
					clusterSize,
					clusterRef,
					markerShadow,
					canZoomToMarker,
					customMarkerClusterIcon
				})
			: markers
	}, [cluster, clusterSize, markers])

	const refMarkerGeolocation = useRef<LeafletMarker>(null)
	const [geolocationCoordinates, setGeolocationCoordinates] = useState<GeolocationCoordinates>({})
	const markerGeolocationMemo = useMemo(() => {
		if (isGeolocated && Object.keys(geolocationCoordinates).length) {
			return MarkerGeolocation(geolocationCoordinates as LatLngExpression, refMarkerGeolocation, markerShadow, customMarkerGeolocationIcon)
		}
		return null
	}, [geolocationCoordinates, isGeolocated])

	const refMarkerSearch = useRef<LeafletMarker>(null)
	const markerSearchMemo = useMemo(() => {
		if (Object.keys(selectedSearchResult).length) {
			// Non-empty: a geosearch result
			return MarkerSearch(selectedSearchResult as GeoSearchResult, refMarkerSearch, markerShadow, customMarkerSearchIcon)
		}
		return null
	}, [selectedSearchResult])

	return (
		<MapContainer {...MAP_DEFAULTS} maxZoom={maxZoom}>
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

			<Tiles inEditor={inEditor} selectedTiles={selectedTiles} />

			<MapControls
				geolocationCoordinates={geolocationCoordinates}
				isGeolocated={isGeolocated}
				setGeolocationCoordinates={setGeolocationCoordinates}
				setSelectedPost={setSelectedPost}
				setSelectedSearchResult={setSelectedSearchResult}
			/>

			{markerGroup}
			{markerGeolocationMemo}
			{markerSearchMemo}
		</MapContainer>
	)
}
