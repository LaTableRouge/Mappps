import { InspectorControls } from '@wordpress/block-editor'
import { PanelBody } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../src/types/blocks'
import type { FiltersAttributes } from '../types'
import UnitFiltersSize from './controls/UnitFiltersSize'

type ControlsProps = {
	attributes: FiltersAttributes
	setAttributes: SetAttributes<FiltersAttributes>
}

export default function Controls({ attributes, setAttributes }: ControlsProps) {
	const { selectedFiltersSize } = attributes

	return (
		<InspectorControls>
			<PanelBody initialOpen title={__('Data settings', 'mappps')}>
				<UnitFiltersSize defaultValue={selectedFiltersSize} setAttributes={setAttributes} />
			</PanelBody>
		</InspectorControls>
	)
}
