import type { CSSProperties } from 'react'

import { isColorLight } from '../common/functions'
import type { MapppsAttributes } from '../types'

type BlockStyle = CSSProperties & Record<`--${string}`, string | undefined>

export default function AlterBlockProps<T extends { style?: CSSProperties }>(blockProps: T, attributes: MapppsAttributes): T & { style: BlockStyle } {
	const style: BlockStyle = {
		...blockProps.style,
		'--marker-size': attributes.selectedMarkerSize,
		'--cluster-size': attributes.selectedMarkerClusterSize,
		'--color-primary': attributes.selectedPrimaryColor,
		'--color-secondary': attributes.selectedSecondaryColor,
		'--color-marker': attributes.selectedMarkerColor,
		'--color-marker-active': attributes.selectedActiveMarkerColor,
		'--color-cluster': attributes.selectedClusterColor,
		'--color-marker-search': attributes.selectedSearchColor,
		'--color-marker-geolocation': attributes.selectedGeolocationColor,
		'--sidebar-size': attributes.selectedSidebarSize,
		'--popup-size': attributes.selectedPopupsSize,
		'--filter-size': attributes.selectedFiltersSize,
		'--color-button-primary': isColorLight(attributes.selectedPrimaryColor, 170) === 'light' ? 'var(--color-gray-700)' : 'var(--color-white)',
		'--color-button-secondary': isColorLight(attributes.selectedSecondaryColor, 170) === 'light' ? 'var(--color-gray-700)' : 'var(--color-white)'
	}
	if (style.aspectRatio) {
		if (style.aspectRatio !== 'auto') {
			style['--aspect-ratio'] = String(style.aspectRatio)
		}
		delete style.aspectRatio
	}

	const alteredProps = blockProps as T & { style: BlockStyle }
	alteredProps.style = style

	return alteredProps
}
