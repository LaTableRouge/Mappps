import { InspectorControls } from '@wordpress/block-editor'
import { PanelBody } from '@wordpress/components'
import { memo } from '@wordpress/element'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../src/types/blocks'
import type { SearchBarAttributes } from '../types'
import ToggleLimitedSearch from './controls/ToggleLimitedSearch'

type ControlsProps = {
	attributes: SearchBarAttributes
	setAttributes: SetAttributes<SearchBarAttributes>
}

function Controls({ attributes, setAttributes }: ControlsProps) {
	return (
		<InspectorControls>
			<PanelBody initialOpen title={__('Data settings', 'mappps')}>
				<ToggleLimitedSearch defaultValue={attributes.limitedSearch} setAttributes={setAttributes} />
			</PanelBody>
		</InspectorControls>
	)
}

export default memo(Controls)
