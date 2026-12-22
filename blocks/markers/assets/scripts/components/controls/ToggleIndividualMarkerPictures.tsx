import { ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { MarkersAttributes } from '../../types'

type ToggleIndividualMarkerPicturesProps = {
	defaultValue: boolean
	setAttributes: SetAttributes<MarkersAttributes>
}

export default function ToggleIndividualMarkerPictures({ defaultValue, setAttributes }: ToggleIndividualMarkerPicturesProps) {
	const handleChange = (value: boolean) => {
		setAttributes({ useIndividualMarkerPictures: value })
	}

	const helpText = defaultValue ? __('Each marker will use its individual picture', 'mappps') : __('All markers will use the general marker settings', 'mappps')

	return <ToggleControl checked={defaultValue} help={helpText} label={__('Individual marker pictures', 'mappps')} onChange={handleChange} />
}
