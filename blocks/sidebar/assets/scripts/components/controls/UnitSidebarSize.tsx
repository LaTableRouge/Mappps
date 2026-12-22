import { __experimentalUnitControl as UnitControl } from '@wordpress/components'
import { memo, useCallback } from '@wordpress/element'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { SidebarAttributes } from '../../types'

type UnitSidebarSizeProps = {
	defaultValue: string
	setAttributes: SetAttributes<SidebarAttributes>
}

const UNITS = [
	{ value: 'px', label: 'px', default: 0 },
	{ value: 'cqw', label: 'cqw', default: 0 },
	{ value: '%', label: '%', default: 0 }
]

function UnitSidebarSize({ defaultValue, setAttributes }: UnitSidebarSizeProps) {
	const handleChange = useCallback(
		(value?: string) => {
			if (!value) return

			setAttributes({ selectedSidebarSize: value })
		},
		[setAttributes]
	)

	return <UnitControl help={__('Desktop only', 'mappps')} label={__('Sidebar size', 'mappps')} units={UNITS} value={defaultValue} onChange={handleChange} />
}

export default memo(UnitSidebarSize)
