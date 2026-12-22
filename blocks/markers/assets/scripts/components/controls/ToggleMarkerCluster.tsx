import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { MarkersAttributes } from '../../types'

type ToggleMarkerClusterProps = {
	defaultValue: boolean
	setAttributes: SetAttributes<MarkersAttributes>
}

export default function ToggleMarkerCluster({ defaultValue, setAttributes }: ToggleMarkerClusterProps) {
	const handleChange = (value: boolean) => {
		setAttributes({ isClustered: value })
	}

	const helpText = defaultValue ? __('Markers will be clustered', 'mappps') : __('Markers will not be clustered', 'mappps')

	return <ToggleControl checked={defaultValue} help={helpText} label={__('Marker clustering', 'mappps')} onChange={handleChange} />
}
