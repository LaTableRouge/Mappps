import type { CSSProperties } from 'react'

import { isColorLight } from '../../../../../src/helpers/scripts/functions'
import type { MapppsBlocksAttributes } from '../types'

type StyleAttributes = Pick<MapppsBlocksAttributes, 'selectedPrimaryColor' | 'selectedSecondaryColor' | 'sharedAttributes'>

export default function AlterBlockProps<T extends Record<string, unknown>>(blockProps: T, attributes?: StyleAttributes): T {
	if (!attributes) {
		return blockProps
	}

	const { selectedPrimaryColor, selectedSecondaryColor, sharedAttributes } = attributes
	const blockStyle = blockProps.style as CSSProperties | undefined

	const style: CSSProperties & Record<`--${string}`, string | number | undefined> = {
		...blockStyle,
		'--color-primary': selectedPrimaryColor,
		'--color-secondary': selectedSecondaryColor,
		'--color-button-primary': isColorLight(selectedPrimaryColor, 170) === 'light' ? 'var(--color-gray-700)' : 'var(--color-white)',
		'--color-button-secondary': isColorLight(selectedSecondaryColor, 170) === 'light' ? 'var(--color-gray-700)' : 'var(--color-white)',
		'--sidebar-size': sharedAttributes?.selectedSidebarSize,
		'--details-size': sharedAttributes?.selectedDetailsSize
	}

	// Handle aspect ratio
	if (blockStyle?.aspectRatio && blockStyle.aspectRatio !== 'auto') {
		style['--aspect-ratio'] = blockStyle.aspectRatio
	}

	return {
		...blockProps,
		style
	}
}
