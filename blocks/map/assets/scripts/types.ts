import type { MediaPicture } from '../../../../src/types/blocks'

// Tile layers saved by previous versions (now resolved through `selectedMapTiles`)
type LegacyMapTile = {
	label: string
	value: string
	maxZoom: number
}

// Mirrors the `attributes` declared in block.json (marker settings are synced from the child mppps/markers block)
export type MapAttributes = {
	selectedMarkerSize: string
	selectedMarkerClusterSize: string
	selectedMaxZoom: number
	selectedMaxMarkerZoom: number
	isClustered: boolean
	isGeolocated: boolean
	haveShadow: boolean
	canZoomToMarker: boolean
	mapTiles: LegacyMapTile[]
	selectedMapTiles: string
	selectedMarkerColor: string
	selectedClusterColor: string
	selectedClusterTextColor: string
	selectedSearchColor: string
	selectedGeolocationColor: string
	selectedBoundsPadding: number
	selectedActiveMarkerColor: string
	selectedMarkerIcon: MediaPicture
	selectedMarkerClusterIcon: MediaPicture
	selectedMarkerGeolocationIcon: MediaPicture
	selectedMarkerSearchIcon: MediaPicture
	useIndividualMarkerPictures: boolean
}
