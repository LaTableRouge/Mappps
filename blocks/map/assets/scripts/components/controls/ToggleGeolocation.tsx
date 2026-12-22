import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { MapAttributes } from '../../types'

type ToggleGeolocationProps = {
	defaultValue: boolean
	setAttributes: SetAttributes<MapAttributes>
}

export default function ToggleGeolocation({ defaultValue, setAttributes }: ToggleGeolocationProps) {
	const handleChange = (value: boolean) => {
		setAttributes({ isGeolocated: value })
	}

	const helpText = defaultValue ? __('Users will be able to geolocate themselves', 'mappps') : ''

	return <ToggleControl checked={defaultValue} help={helpText} label={__('Geolocation', 'mappps')} onChange={handleChange} />
}
