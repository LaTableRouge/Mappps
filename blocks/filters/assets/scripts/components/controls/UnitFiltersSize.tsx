import { __experimentalUnitControl as UnitControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { FiltersAttributes } from '../../types'

type UnitFiltersSizeProps = {
	defaultValue: string
	setAttributes: SetAttributes<FiltersAttributes>
}

const UNITS = [
	{ value: 'px', label: 'px', default: 0 },
	{ value: 'cqw', label: 'cqw', default: 0 },
	{ value: '%', label: '%', default: 0 }
]

export default function UnitFiltersSize({ defaultValue, setAttributes }: UnitFiltersSizeProps) {
	const handleChange = (value?: string) => {
		setAttributes({ selectedFiltersSize: value })
	}

	return (
		<UnitControl
			help={__('Desktop only, set the maximum size for the filter popup', 'mappps')}
			label={__('Filters size', 'mappps')}
			units={UNITS}
			value={defaultValue}
			onChange={handleChange}
		/>
	)
}
