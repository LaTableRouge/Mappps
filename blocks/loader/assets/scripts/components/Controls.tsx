import { InspectorControls } from '@wordpress/block-editor'
import type { BlockEditProps } from '@wordpress/blocks'
import { PanelBody } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { LoaderAttributes } from '../types'
import UnitSpinnerSize from './controls/UnitSpinnerSize'

type ControlsProps = Pick<BlockEditProps<LoaderAttributes>, 'attributes' | 'setAttributes'>

export default function Controls({ attributes, setAttributes }: ControlsProps) {
	const { selectedSpinnerSize } = attributes

	return (
		<InspectorControls>
			<PanelBody initialOpen title={__('Render settings', 'mappps')}>
				<UnitSpinnerSize defaultValue={selectedSpinnerSize} setAttributes={setAttributes} />
			</PanelBody>
		</InspectorControls>
	)
}
