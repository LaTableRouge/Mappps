import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { MapppsSetAttributes } from '../../types'

type ToggleStickyFirstProps = {
	defaultValue: boolean
	setAttributes: MapppsSetAttributes
}

export default function ToggleStickyFirst({ defaultValue, setAttributes }: ToggleStickyFirstProps) {
	return (
		<ToggleControl
			checked={defaultValue}
			help={defaultValue ? __('Sticky posts will be displayed first in the sidebar', 'mappps') : ''}
			label={__('Sticky first', 'mappps')}
			onChange={(value: boolean) => {
				setAttributes({ putStickyFirst: value })
			}}
		/>
	)
}
