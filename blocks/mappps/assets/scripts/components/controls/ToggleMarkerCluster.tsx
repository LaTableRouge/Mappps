import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { MapppsSetAttributes } from '../../types'

type ToggleMarkerClusterProps = {
	defaultValue: boolean
	setAttributes: MapppsSetAttributes
}

export default function ToggleMarkerCluster({ defaultValue, setAttributes }: ToggleMarkerClusterProps) {
	return (
		<ToggleControl
			checked={defaultValue}
			help={defaultValue ? __('Markers will be clustered (The clustering cannot be seen in gutenberg)', 'mappps') : __('Markers will not be clustered', 'mappps')}
			label={__('Marker clustering', 'mappps')}
			onChange={(value: boolean) => {
				setAttributes({ isClustered: value })
			}}
		/>
	)
}
