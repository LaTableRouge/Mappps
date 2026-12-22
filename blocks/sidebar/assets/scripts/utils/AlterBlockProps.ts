import type { CSSProperties } from 'react'

import type { SidebarAttributes } from '../types'

export function AlterBlockProps<T extends Record<string, unknown>>(blockProps: T, attributes: Pick<SidebarAttributes, 'selectedSidebarSize'>): T {
	if (!attributes?.selectedSidebarSize) {
		return blockProps
	}

	return {
		...blockProps,
		style: {
			...(blockProps.style as CSSProperties | undefined),
			'--sidebar-size': attributes.selectedSidebarSize
		}
	}
}
