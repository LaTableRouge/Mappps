import type { CSSProperties } from 'react'

import type { PostTemplateAttributes } from '../types'

export default function AlterBlockProps<T extends Record<string, unknown>>(blockProps: T, attributes: Pick<PostTemplateAttributes, 'bgHoverColor'>): T {
	if (!attributes?.bgHoverColor) {
		return blockProps
	}

	return {
		...blockProps,
		style: {
			...(blockProps.style as CSSProperties | undefined),
			'--bg-hover-color': attributes.bgHoverColor
		}
	}
}
