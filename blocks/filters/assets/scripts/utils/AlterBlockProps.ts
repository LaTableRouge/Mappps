import type { CSSProperties } from 'react'

import type { FiltersAttributes } from '../types'

export default function AlterBlockProps<T extends Record<string, unknown>>(blockProps: T, attributes: Pick<FiltersAttributes, 'selectedFiltersSize'>): T {
	const { selectedFiltersSize } = attributes

	return {
		...blockProps,
		style: {
			...(blockProps.style as CSSProperties | undefined),
			'--filter-size': selectedFiltersSize
		}
	}
}
