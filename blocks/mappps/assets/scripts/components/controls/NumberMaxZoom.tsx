import { __experimentalNumberControl as NumberControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import { toNumberAttribute } from '../../../../../../src/helpers/scripts/functions'
import type { MapppsSetAttributes } from '../../types'

type InputMaxZoomProps = {
	defaultValue: number
	max: number
	setAttributes: MapppsSetAttributes
}

export default function InputMaxZoom({ defaultValue, max, setAttributes }: InputMaxZoomProps) {
	return (
		<NumberControl
			help={__('The maximum zoom level allowed for the map', 'mappps')}
			isShiftStepEnabled={false}
			label={__('Maximum zoom', 'mappps')}
			max={max}
			min={0}
			step={1}
			value={defaultValue > max ? max : defaultValue}
			onChange={(value?: string) => {
				const zoom = toNumberAttribute(value)
				setAttributes({ selectedMaxZoom: zoom !== undefined && zoom > max ? max : zoom })
			}}
		/>
	)
}
