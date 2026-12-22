import type { DivIcon, FeatureGroup, LatLng, LatLngExpression, Marker, MarkerOptions, Popup } from 'leaflet'

import type { QueriedPost } from './blocks'

export type { MediaPicture } from './blocks'

// Post meta registered in includes/custom-fields/register-post-meta.php
export type MapPostMeta = {
	lat: number | string
	lng: number | string
	// JSON-encoded MediaPicture
	mappps_marker?: string
}

export type MapPost = QueriedPost & {
	meta: MapPostMeta
}

// A REST record before its coordinates are normalized into `meta.lat` / `meta.lng`
export type RawMapPost = Omit<MapPost, 'meta'> & {
	meta?: Partial<MapPostMeta> & {
		mappps_lat?: number | string
		mappps_lng?: number | string
	}
	acf?: {
		mappps_lat?: number | string
		mappps_lng?: number | string
		mappps_marker?: string
	} | null
}

// Selection states are reset with `{}`
export type EmptyObject = Record<string, never>

export type SelectedPost = MapPost | EmptyObject

// Result of a leaflet-geosearch provider (OpenStreetMap)
export type GeoSearchResult = {
	label: string
	x: number
	y: number
}

export type SelectedSearchResult = GeoSearchResult | EmptyObject

export type GeolocationCoordinates = LatLngExpression | EmptyObject

// Markers receive their post through the `data` option, and Leaflet keeps the bound popup in `_popup`
export type PostMarker = Marker & {
	options: MarkerOptions & { data: MapPost }
	_popup?: Popup
}

// What `iconCreateFunction` receives (an L.MarkerCluster)
export type ClusterLike = {
	getChildCount: () => number
}

// A cluster marker, as returned by `getVisibleParent()`
export type VisibleClusterParent = Marker & {
	spiderfy: () => void
	_preSpiderfyLatlng?: LatLng
	_childCount?: number
}

// Subset of the vendored L.MarkerClusterGroup API used by the blocks
export type MarkerClusterInstance = FeatureGroup & {
	zoomToShowLayer: (layer: Marker, callback?: () => void) => void
	getVisibleParent: (marker: Marker) => VisibleClusterParent | null
}

export type ClusterIconFactory = (cluster: ClusterLike) => DivIcon
