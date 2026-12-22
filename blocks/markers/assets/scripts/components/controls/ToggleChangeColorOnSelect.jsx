import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

// Default "Selected color" restored when the color change is turned back on
const DEFAULT_ACTIVE_COLOR = '#AE2012'

export default function ToggleChangeColorOnSelect({ defaultValue, setAttributes }) {
	const handleChange = (value) => {
		// Stored in `selectedActiveMarkerColor`: empty string = keep the marker color on select
		setAttributes({ selectedActiveMarkerColor: value ? DEFAULT_ACTIVE_COLOR : '' })
	}

	const helpText = defaultValue ? __('The selected marker uses the "Selected color"', 'mappps') : __('The selected marker keeps its color', 'mappps')

	return (
		<ToggleControl
			checked={defaultValue}
			className="mappps-control-markers-selected-toggle"
			help={helpText}
			label={__('Change color when selected?', 'mappps')}
			onChange={handleChange}
		/>
	)
}
