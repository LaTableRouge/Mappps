import { InspectorControls } from '@wordpress/block-editor'
import { memo } from '@wordpress/element'

import type { SetAttributes } from '../../../../../src/types/blocks'
import type { PostTemplateAttributes } from '../types'
import ColorMap from './controls/ColorMap'

type ControlsProps = {
	attributes: PostTemplateAttributes
	setAttributes: SetAttributes<PostTemplateAttributes>
}

function Controls({ attributes, setAttributes }: ControlsProps) {
	return (
		<InspectorControls>
			<ColorMap defaultValue={attributes.bgHoverColor} setAttributes={setAttributes} />
		</InspectorControls>
	)
}

export default memo(Controls)
