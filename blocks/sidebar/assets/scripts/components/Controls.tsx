import { InspectorControls } from '@wordpress/block-editor'
import { PanelBody } from '@wordpress/components'
import { memo } from '@wordpress/element'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../src/types/blocks'
import type { SidebarAttributes } from '../types'
import UnitSidebarSize from './controls/UnitSidebarSize'

type ControlsProps = {
	attributes: SidebarAttributes
	setAttributes: SetAttributes<SidebarAttributes>
}

function Controls({ attributes, setAttributes }: ControlsProps) {
	return (
		<InspectorControls>
			<PanelBody initialOpen title={__('Data settings', 'mappps')}>
				<UnitSidebarSize defaultValue={attributes.selectedSidebarSize} setAttributes={setAttributes} />
			</PanelBody>
		</InspectorControls>
	)
}

export default memo(Controls)
