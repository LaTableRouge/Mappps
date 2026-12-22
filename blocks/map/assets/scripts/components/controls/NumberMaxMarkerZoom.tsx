import { __experimentalNumberControl as NumberControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import { toNumberAttribute } from '../../../../../../src/helpers/scripts/functions'
import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { MapAttributes } from '../../types'

type InputMaxMarkerZoomProps = {
	defaultValue: number
	max: number
	setAttributes: SetAttributes<MapAttributes>
}

export default function InputMaxMarkerZoom({ defaultValue, max, setAttributes }: InputMaxMarkerZoomProps) {
	const handleChange = (value?: string) => {
		setAttributes({ selectedMaxMarkerZoom: toNumberAttribute(value) })
	}

	return (
		<NumberControl
			help={__('The maximum zoom level allowed for the map when a marker is selected', 'mappps')}
			isShiftStepEnabled={false}
			label={__('Maximum marker zoom', 'mappps')}
			max={max}
			min={0}
			value={defaultValue}
			onChange={handleChange}
		/>
	)
}
