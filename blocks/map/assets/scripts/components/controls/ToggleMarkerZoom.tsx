import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { MapAttributes } from '../../types'

type ToggleMarkerZoomProps = {
	defaultValue: boolean
	setAttributes: SetAttributes<MapAttributes>
}

export default function ToggleMarkerZoom({ defaultValue, setAttributes }: ToggleMarkerZoomProps) {
	const handleChange = (value: boolean) => {
		setAttributes({ canZoomToMarker: value })
	}

	const helpText = defaultValue ? __('The map will zoom to the marker when clicked', 'mappps') : ''

	return <ToggleControl checked={defaultValue} help={helpText} label={__('Zoom to marker', 'mappps')} onChange={handleChange} />
}
