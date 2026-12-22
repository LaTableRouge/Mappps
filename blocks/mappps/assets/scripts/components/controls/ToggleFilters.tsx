import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { MapppsSetAttributes } from '../../types'

type ToggleFiltersProps = {
	defaultValue: boolean
	setAttributes: MapppsSetAttributes
}

export default function ToggleFilters({ defaultValue, setAttributes }: ToggleFiltersProps) {
	return (
		<ToggleControl
			checked={defaultValue}
			help={defaultValue ? __('A filter dropdown will be displayed', 'mappps') : ''}
			label={__('Display filters?', 'mappps')}
			onChange={(value: boolean) => {
				setAttributes({ displayFilters: value })
			}}
		/>
	)
}
