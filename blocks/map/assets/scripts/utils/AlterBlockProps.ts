import type { CSSProperties } from 'react'

import type { MapAttributes } from '../types'

type ColorAttributes = Pick<
	MapAttributes,
	| 'selectedActiveMarkerColor'
	| 'selectedClusterColor'
	| 'selectedClusterTextColor'
	| 'selectedGeolocationColor'
	| 'selectedMarkerClusterSize'
	| 'selectedMarkerColor'
	| 'selectedMarkerSize'
	| 'selectedSearchColor'
>

export default function AlterBlockProps<T extends Record<string, unknown>>(blockProps: T, attributes: ColorAttributes): T {
	const {
		selectedActiveMarkerColor,
		selectedClusterColor,
		selectedClusterTextColor,
		selectedGeolocationColor,
		selectedMarkerClusterSize,
		selectedMarkerColor,
		selectedMarkerSize,
		selectedSearchColor
	} = attributes

	return {
		...blockProps,
		style: {
			...(blockProps.style as CSSProperties | undefined),
			'--marker-size': selectedMarkerSize,
			'--cluster-size': selectedMarkerClusterSize,
			'--color-marker': selectedMarkerColor,
			'--color-marker-active': selectedActiveMarkerColor,
			'--color-cluster': selectedClusterColor,
			'--color-cluster-text': selectedClusterTextColor,
			'--color-marker-search': selectedSearchColor,
			'--color-marker-geolocation': selectedGeolocationColor
		}
	}
}
