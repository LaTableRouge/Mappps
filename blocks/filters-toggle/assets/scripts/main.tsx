import { useState } from '@wordpress/element'
import { __ } from '@wordpress/i18n'
import type { MouseEvent } from 'react'

import useGlobalState from '../../../../src/helpers/scripts/use-global-state'

type MainProps = {
	blockId?: string
}

export default function Main({ blockId }: MainProps) {
	const [filtersOpen, setFiltersOpen] = useState(false)
	const [selectedPost, setSelectedPost] = useState<Record<string, unknown>>({})
	const [filtersCount, setFiltersCount] = useState(0)

	// Setup global state handlers
	useGlobalState(blockId, filtersOpen, setFiltersOpen, 'filtersOpen')
	useGlobalState(blockId, selectedPost, setSelectedPost, 'selectedPost')
	useGlobalState(blockId, filtersCount, setFiltersCount, 'filtersCount')

	const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
		e.preventDefault()
		setFiltersOpen(!filtersOpen)

		if (Object.keys(selectedPost).length) {
			setSelectedPost({})
		}
	}

	const buttonLabel = filtersOpen ? __('Close filters', 'mappps') : __('Open filters', 'mappps')

	return (
		<button aria-label={buttonLabel} className="custom-button custom-button__with-icon filters-wrapper__toggle" title={buttonLabel} onClick={handleClick}>
			{__('Filters', 'mappps')}
			{filtersCount > 0 && <span className="counter">{filtersCount}</span>}
			<span className="icon-mappps-filter" />
		</button>
	)
}
