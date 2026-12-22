import type { MediaPicture } from '../../../../src/types/blocks'

// Mirrors the `attributes` declared in block.json
export type MarkersAttributes = {
	selectedMarkerSize: string
	selectedMarkerClusterSize: string
	isClustered: boolean
	haveShadow: boolean
	selectedMarkerIcon: MediaPicture
	selectedMarkerClusterIcon: MediaPicture
	selectedMarkerGeolocationIcon: MediaPicture
	selectedMarkerSearchIcon: MediaPicture
	selectedMarkerColor: string
	selectedClusterColor: string
	selectedClusterTextColor: string
	selectedSearchColor: string
	selectedGeolocationColor: string
	selectedActiveMarkerColor: string
	useIndividualMarkerPictures: boolean
}

export type MarkerIconKey = 'selectedMarkerIcon' | 'selectedMarkerClusterIcon' | 'selectedMarkerGeolocationIcon' | 'selectedMarkerSearchIcon'

export type MarkerSizeKey = 'selectedMarkerSize' | 'selectedMarkerClusterSize'

export type ColorSetting = {
	value?: string
	label: string
	onChange: (value?: string) => void
}
