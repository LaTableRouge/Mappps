import { __experimentalUnitControl as UnitControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { MapppsSetAttributes } from '../../types'

type UnitPopupsSizeProps = {
	defaultValue: string
	setAttributes: MapppsSetAttributes
}

export default function UnitPopupsSize({ defaultValue, setAttributes }: UnitPopupsSizeProps) {
	return (
		<UnitControl
			help={__('Desktop only, set the maximum size for the details popup', 'mappps')}
			label={__('Popups size', 'mappps')}
			units={[
				{ value: 'px', label: 'px', default: 0 },
				{ value: 'cqw', label: 'cqw', default: 0 },
				{ value: '%', label: '%', default: 0 }
			]}
			value={defaultValue}
			onChange={(value?: string) => {
				setAttributes({ selectedPopupsSize: value })
			}}
		/>
	)
}
