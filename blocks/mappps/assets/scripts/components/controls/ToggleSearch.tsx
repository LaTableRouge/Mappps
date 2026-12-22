import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { MapppsSetAttributes } from '../../types'

type ToggleSearchProps = {
	defaultValue: boolean
	setAttributes: MapppsSetAttributes
}

export default function ToggleSearch({ defaultValue, setAttributes }: ToggleSearchProps) {
	return (
		<ToggleControl
			checked={defaultValue}
			help={defaultValue ? __('A search bar will be displayed', 'mappps') : ''}
			label={__('Display search bar?', 'mappps')}
			onChange={(value: boolean) => {
				setAttributes({ displaySearch: value })
			}}
		/>
	)
}
