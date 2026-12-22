import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css'
import 'leaflet-defaulticon-compatibility'
import 'leaflet/dist/leaflet.css'
import 'leaflet-gesture-handling/dist/leaflet-gesture-handling.css'
import '../../../../../src/helpers/scripts/leaflet.markercluster/dist/MarkerCluster.css'

import { createRef, useMemo, useRef, useState } from '@wordpress/element'
import { MapContainer } from 'react-leaflet'

import ChangeView from '../utils/ChangeView'
import ElevationHover from './map/ElevationHover'
import MapControls from './map/MapControls'
import MarkerCluster from './map/MarkerCluster'
import MarkerGeolocation from './map/MarkerGeolocation'
import Markers from './map/Markers'
import MarkerSearch from './map/MarkerSearch'
import Shapes from './map/Shapes'
import Tiles from './map/Tiles'

const MAP_DEFAULTS = {
	doubleClickZoom: false,
	scrollWheelZoom: false,
	zoomControl: false,
	zoomSnap: 0.1
}

export default function Map({
	blockId,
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
}) {
	const clusterRef = useRef(null)
	const markerRefs = useRef([])
	markerRefs.current = posts.map((_, i) => markerRefs.current[i] ?? createRef())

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

	const shapes = Shapes({
		posts,
		size: markerSize,
		selectedPost,
		setSelectedPost,
		haveShadow: markerShadow,
		customMarkerIcon,
		useIndividualMarkerPictures
	})

	const refMarkerGeolocation = useRef(null)
	const [geolocationCoordinates, setGeolocationCoordinates] = useState({})
	const markerGeolocationMemo = useMemo(() => {
		if (isGeolocated && Object.keys(geolocationCoordinates).length) {
			return MarkerGeolocation(geolocationCoordinates, refMarkerGeolocation, markerShadow, customMarkerGeolocationIcon)
		}
		return null
	}, [geolocationCoordinates, isGeolocated])

	const refMarkerSearch = useRef(null)
	const markerSearchMemo = useMemo(() => {
		if (Object.keys(selectedSearchResult).length) {
			return MarkerSearch(selectedSearchResult, refMarkerSearch, markerShadow, customMarkerSearchIcon)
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
				posts={posts}
				refCluster={clusterRef}
				refMarkerGeolocation={refMarkerGeolocation}
				refMarkerSearch={refMarkerSearch}
				refsMarker={markerRefs}
				selectedPost={selectedPost}
			/>

			<Tiles inEditor={inEditor} selectedTiles={selectedTiles} />

			<MapControls
				geolocationCoordinates={geolocationCoordinates}
				inEditor={inEditor}
				isGeolocated={isGeolocated}
				setGeolocationCoordinates={setGeolocationCoordinates}
				setSelectedPost={setSelectedPost}
				setSelectedSearchResult={setSelectedSearchResult}
			/>

			{shapes}
			<ElevationHover blockId={blockId} />
			{markerGroup}
			{markerGeolocationMemo}
			{markerSearchMemo}
		</MapContainer>
	)
}
