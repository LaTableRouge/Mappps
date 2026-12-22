import type { CSSProperties } from 'react'

import type { PostDetailsAttributes } from '../types'

export default function AlterBlockProps<T extends Record<string, unknown>>(blockProps: T, attributes: Pick<PostDetailsAttributes, 'selectedDetailsSize'>): T {
	if (!attributes?.selectedDetailsSize) {
		return blockProps
	}

	return {
		...blockProps,
		style: {
			...(blockProps.style as CSSProperties | undefined),
			'--details-size': attributes.selectedDetailsSize
		}
	}
}
