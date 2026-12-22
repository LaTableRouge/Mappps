import { SelectControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { MapppsSetAttributes } from '../../types'

type SelectDisplayTypeProps = {
	defaultValue: string
	setAttributes: MapppsSetAttributes
}

export default function SelectDisplayType({ defaultValue, setAttributes }: SelectDisplayTypeProps) {
	const options = [
		{ label: __('Map + Sidebar', 'mappps'), value: 'full' },
		{ label: __('Map', 'mappps'), value: 'map' }
	]

	return (
		<SelectControl
			defaultValue={defaultValue}
			label={__('Display mode', 'mappps')}
			options={options}
			onChange={(value: string) => {
				setAttributes({ selectedDisplayType: value })
			}}
		/>
	)
}
