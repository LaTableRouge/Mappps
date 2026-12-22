import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { MapppsSetAttributes } from '../../types'

type ToggleLimitedSearchProps = {
	defaultValue: boolean
	setAttributes: MapppsSetAttributes
}

export default function ToggleLimitedSearch({ defaultValue, setAttributes }: ToggleLimitedSearchProps) {
	return (
		<ToggleControl
			checked={defaultValue}
			help={defaultValue ? __('Search results will be limited to the selected posts', 'mappps') : ''}
			label={__('Limit search results?', 'mappps')}
			onChange={(value: boolean) => {
				setAttributes({ limitedSearch: value })
			}}
		/>
	)
}
