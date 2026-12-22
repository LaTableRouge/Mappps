import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { PostDetailsAttributes } from '../../types'

type ToggleOpenInNewTabProps = {
	defaultValue: boolean
	setAttributes: SetAttributes<PostDetailsAttributes>
}

export default function ToggleOpenInNewTab({ defaultValue, setAttributes }: ToggleOpenInNewTabProps) {
	return (
		<ToggleControl
			checked={defaultValue}
			help={defaultValue ? __('The "Open in new tab" button will be displayed', 'mappps') : ''}
			label={__('Display "Open in new tab" button?', 'mappps')}
			onChange={(value: boolean) => {
				setAttributes({ showOpenInNewTab: value })
			}}
		/>
	)
}
