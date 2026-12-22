/**
 * WordPress dependencies
 */
import { __experimentalToolsPanelItem as ToolsPanelItem, RangeControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { SetQuery } from '../types'

type RangePerPageProps = {
	defaultValue: number
	offset?: number
	onChange: SetQuery
}

const MIN_POSTS_PER_PAGE = 1
const MAX_POSTS_PER_PAGE = 100

export default function RangePerPage({ defaultValue, offset = 0, onChange }: RangePerPageProps) {
	return (
		<ToolsPanelItem hasValue={() => defaultValue > 0} label={__('Max items displayed', 'mappps')}>
			<RangeControl
				__next40pxDefaultSize
				__nextHasNoMarginBottom
				label={__('Max items displayed', 'mappps')}
				max={MAX_POSTS_PER_PAGE}
				min={MIN_POSTS_PER_PAGE}
				step={1}
				value={Number(defaultValue)}
				onChange={(newPerPage) => {
					if (newPerPage === undefined || isNaN(newPerPage) || newPerPage < MIN_POSTS_PER_PAGE || newPerPage > MAX_POSTS_PER_PAGE) {
						return
					}
					onChange({ perPage: newPerPage, offset })
				}}
			/>
		</ToolsPanelItem>
	)
}
