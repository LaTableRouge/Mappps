import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { MarkersAttributes } from '../../types'

type ToggleMarkerShadowProps = {
	defaultValue: boolean
	setAttributes: SetAttributes<MarkersAttributes>
}

export default function ToggleMarkerShadow({ defaultValue, setAttributes }: ToggleMarkerShadowProps) {
	const handleChange = (value: boolean) => {
		setAttributes({ haveShadow: value })
	}

	const helpText = defaultValue ? __('Markers will have a shadow beneath them', 'mappps') : ''

	return <ToggleControl checked={defaultValue} help={helpText} label={__('Marker shadow', 'mappps')} onChange={handleChange} />
}
