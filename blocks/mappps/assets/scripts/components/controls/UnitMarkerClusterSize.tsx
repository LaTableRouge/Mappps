import { __experimentalUnitControl as UnitControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { MapppsSetAttributes } from '../../types'

type UnitMarkerClusterSizeProps = {
	defaultValue: string
	setAttributes: MapppsSetAttributes
}

export default function UnitMarkerClusterSize({ defaultValue, setAttributes }: UnitMarkerClusterSizeProps) {
	return (
		<UnitControl
			help={__('The displayed sizes of the cluster icons', 'mappps')}
			label={__('Cluster icon size', 'mappps')}
			units={[{ value: 'px', label: 'px', default: 0 }]}
			value={defaultValue}
			onChange={(value?: string) => {
				setAttributes({ selectedMarkerClusterSize: value })
			}}
		/>
	)
}
