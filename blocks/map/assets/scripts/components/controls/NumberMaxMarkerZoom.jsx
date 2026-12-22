import { __experimentalNumberControl as NumberControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

export default function InputMaxMarkerZoom({ defaultValue, max, setAttributes }) {
	const handleChange = (value) => {
		// NumberControl returns a string: store a number (attribute type), ignore an empty field
		const number = parseInt(value, 10)
		if (Number.isNaN(number)) return

		setAttributes({ selectedMaxMarkerZoom: number })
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
