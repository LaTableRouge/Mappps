import { PanelColorSettings } from '@wordpress/block-editor'
import { memo } from '@wordpress/element'
import { __ } from '@wordpress/i18n'

import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { MapppsBlocksAttributes } from '../../types'

type ColorMapProps = {
	defaultValues: {
		primary: string
		secondary: string
	}
	setAttributes: SetAttributes<MapppsBlocksAttributes>
}

function ColorMap({ defaultValues, setAttributes }: ColorMapProps) {
	return (
		<PanelColorSettings
			colorSettings={[
				{
					value: defaultValues.primary,
					label: __('Primary', 'mappps'),
					onChange: (value?: string) => {
						setAttributes({ selectedPrimaryColor: value })
					}
				},
				{
					value: defaultValues.secondary,
					label: __('Secondary', 'mappps'),
					onChange: (value?: string) => {
						setAttributes({ selectedSecondaryColor: value })
					}
				}
			]}
			title={__('Colors', 'mappps')}
		/>
	)
}

export default memo(ColorMap)
