import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { PostDetailsAttributes } from '../../types'

type ToggleViewItineraryProps = {
	defaultValue: boolean
	setAttributes: SetAttributes<PostDetailsAttributes>
}

export default function ToggleViewItinerary({ defaultValue, setAttributes }: ToggleViewItineraryProps) {
	return (
		<ToggleControl
			checked={defaultValue}
			help={defaultValue ? __('The "View itinerary" button will be displayed', 'mappps') : ''}
			label={__('Display "View itinerary" button?', 'mappps')}
			onChange={(value: boolean) => {
				setAttributes({ showViewItinerary: value })
			}}
		/>
	)
}
