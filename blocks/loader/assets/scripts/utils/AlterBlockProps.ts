import type { CSSProperties } from 'react'

import type { LoaderAttributes } from '../types'

type LoaderStyle = CSSProperties & Record<'--spinner-size', string>

export default function AlterBlockProps<T extends Record<string, unknown>>(blockProps: T, attributes: Pick<LoaderAttributes, 'selectedSpinnerSize'>): T & { style: LoaderStyle } {
	const style: LoaderStyle = {
		...(blockProps.style as CSSProperties | undefined),
		'--spinner-size': `${attributes.selectedSpinnerSize}px`
	}

	return Object.assign(blockProps, { style })
}
