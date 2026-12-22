import { __experimentalUnitControl as UnitControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { MarkersAttributes, MarkerSizeKey } from '../../types'

const UNITS = [{ value: 'px', label: 'px', default: 0 }]

type UnitSizeProps = {
	attributeKey: MarkerSizeKey
	defaultValue: string
	setAttributes: SetAttributes<MarkersAttributes>
}

export default function UnitSize({ attributeKey, defaultValue, setAttributes }: UnitSizeProps) {
	const handleChange = (value?: string) => {
		setAttributes({ [attributeKey]: value })
	}

	return <UnitControl help={__('The displayed sizes of the icons', 'mappps')} label={__('Icon size', 'mappps')} units={UNITS} value={defaultValue} onChange={handleChange} />
}
