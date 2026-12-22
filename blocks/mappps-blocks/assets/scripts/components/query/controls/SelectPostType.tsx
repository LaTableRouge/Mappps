import { __experimentalToolsPanelItem as ToolsPanelItem, SelectControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SelectOption } from '../types'

type SelectPostTypeProps = {
	defaultValue: string
	onChange: (postType: string) => void
	options: SelectOption[]
}

export default function SelectPostType({ defaultValue, onChange, options }: SelectPostTypeProps) {
	return (
		<ToolsPanelItem isShownByDefault hasValue={() => defaultValue !== 'post'} label={__('Post type', 'mappps')} onDeselect={() => onChange('post')}>
			<SelectControl
				__next40pxDefaultSize
				__nextHasNoMarginBottom
				help={__('Select the type of content to display: posts, pages, or custom post types.', 'mappps')}
				label={__('Post type', 'mappps')}
				options={options}
				value={defaultValue}
				onChange={onChange}
			/>
		</ToolsPanelItem>
	)
}
