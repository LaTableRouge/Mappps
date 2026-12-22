import { __experimentalUnitControl as UnitControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { MapppsSetAttributes } from '../../types'

type UnitMarkerSizeProps = {
	defaultValue: string
	setAttributes: MapppsSetAttributes
}

export default function UnitMarkerSize({ defaultValue, setAttributes }: UnitMarkerSizeProps) {
	return (
		<UnitControl
			help={__('The displayed sizes of the marker icons', 'mappps')}
			label={__('Marker icon size', 'mappps')}
			units={[{ value: 'px', label: 'px', default: 0 }]}
			value={defaultValue}
			onChange={(value?: string) => {
				setAttributes({ selectedMarkerSize: value })
			}}
		/>
	)
}
