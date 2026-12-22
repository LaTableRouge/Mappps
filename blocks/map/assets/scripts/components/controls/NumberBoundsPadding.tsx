import { __experimentalNumberControl as NumberControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import { toNumberAttribute } from '../../../../../../src/helpers/scripts/functions'
import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { MapAttributes } from '../../types'

type InputBoundsPaddingProps = {
	defaultValue: number
	setAttributes: SetAttributes<MapAttributes>
}

export default function InputBoundsPadding({ defaultValue, setAttributes }: InputBoundsPaddingProps) {
	const handleChange = (value?: string) => {
		setAttributes({ selectedBoundsPadding: toNumberAttribute(value) })
	}

	return (
		<NumberControl
			help={__('The padding value for the bounds of the map', 'mappps')}
			isShiftStepEnabled={false}
			label={__('Bounds padding', 'mappps')}
			min={0}
			value={defaultValue}
			onChange={handleChange}
		/>
	)
}
