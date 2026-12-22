import { __experimentalToolsPanelItem as ToolsPanelItem, SelectControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetQuery } from '../types'

const stickyOptions = [
	{ label: __('Include', 'mappps'), value: '' },
	{ label: __('Ignore', 'mappps'), value: 'ignore' },
	{ label: __('Exclude', 'mappps'), value: 'exclude' },
	{ label: __('Only', 'mappps'), value: 'only' }
]

export default function SelectSticky({ defaultValue, onChange }: { defaultValue: string; onChange: SetQuery }) {
	return (
		<ToolsPanelItem isShownByDefault hasValue={() => !!defaultValue} label={__('Sticky posts', 'mappps')} onDeselect={() => onChange({ sticky: '' })}>
			<SelectControl
				__next40pxDefaultSize
				__nextHasNoMarginBottom
				help={__('Sticky posts always appear first, regardless of their publish date.', 'mappps')}
				label={__('Sticky posts', 'mappps')}
				options={stickyOptions}
				value={defaultValue}
				onChange={(value) => {
					onChange({ sticky: value })
				}}
			/>
		</ToolsPanelItem>
	)
}
