import { PanelColorSettings } from '@wordpress/block-editor'
import { memo, useCallback } from '@wordpress/element'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { PostTemplateAttributes } from '../../types'

type ColorMapProps = {
	defaultValue: string
	setAttributes: SetAttributes<PostTemplateAttributes>
}

function ColorMap({ defaultValue, setAttributes }: ColorMapProps) {
	const handleColorChange = useCallback(
		(value?: string) => {
			setAttributes({ bgHoverColor: value })
		},
		[setAttributes]
	)

	const colorSettings = [
		{
			value: defaultValue,
			label: __('Hover', 'mappps'),
			onChange: handleColorChange
		}
	].filter(Boolean)

	return <PanelColorSettings colorSettings={colorSettings} title={__('Colors', 'mappps')} />
}

export default memo(ColorMap)
