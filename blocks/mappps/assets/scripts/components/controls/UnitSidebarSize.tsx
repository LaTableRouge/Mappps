import { __experimentalUnitControl as UnitControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { MapppsSetAttributes } from '../../types'

type UnitSidebarSizeProps = {
	defaultValue: string
	setAttributes: MapppsSetAttributes
}

export default function UnitSidebarSize({ defaultValue, setAttributes }: UnitSidebarSizeProps) {
	return (
		<UnitControl
			help={__('Desktop only', 'mappps')}
			label={__('Sidebar size', 'mappps')}
			units={[
				{ value: 'px', label: 'px', default: 0 },
				{ value: 'cqw', label: 'cqw', default: 0 },
				{ value: '%', label: '%', default: 0 }
			]}
			value={defaultValue}
			onChange={(value?: string) => {
				setAttributes({ selectedSidebarSize: value })
			}}
		/>
	)
}
