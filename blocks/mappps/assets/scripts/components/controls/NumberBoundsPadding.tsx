import { __experimentalNumberControl as NumberControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import { toNumberAttribute } from '../../../../../../src/helpers/scripts/functions'
import type { MapppsSetAttributes } from '../../types'

type InputBoundsPaddingProps = {
	defaultValue: number
	setAttributes: MapppsSetAttributes
}

export default function InputBoundsPadding({ defaultValue, setAttributes }: InputBoundsPaddingProps) {
	return (
		<NumberControl
			help={__('The padding value for the bounds of the map', 'mappps')}
			isShiftStepEnabled={false}
			label={__('Bounds padding', 'mappps')}
			min={0}
			value={defaultValue}
			onChange={(value?: string) => {
				setAttributes({ selectedBoundsPadding: toNumberAttribute(value) })
			}}
		/>
	)
}
