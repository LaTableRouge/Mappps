import { __experimentalNumberControl as NumberControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

export default function InputBoundsPadding({ defaultValue, setAttributes }) {
	const handleChange = (value) => {
		// NumberControl returns a string: store a number (attribute type), ignore an empty field
		const number = parseInt(value, 10)
		if (Number.isNaN(number)) return

		setAttributes({ selectedBoundsPadding: number })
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
