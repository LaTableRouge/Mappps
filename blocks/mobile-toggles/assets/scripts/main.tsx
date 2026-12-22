import { memo, useCallback, useState } from '@wordpress/element'
import { __ } from '@wordpress/i18n'
import type { MouseEvent } from 'react'

import useGlobalState from '../../../../src/helpers/scripts/use-global-state'

type MainProps = {
	blockId?: string
	hasFilters: boolean
	hasSidebar: boolean
}

function Main({ blockId, hasFilters, hasSidebar }: MainProps) {
	const [mobileIsMapDisplayed, setMobileIsMapDisplayed] = useState(true)
	const [filtersOpen, setFiltersOpen] = useState(false)
	const [selectedPost, setSelectedPost] = useState<Record<string, unknown>>({})
	const [filtersCount, setFiltersCount] = useState(0)

	useGlobalState(blockId, mobileIsMapDisplayed, setMobileIsMapDisplayed, 'mobileIsMapDisplayed')
	useGlobalState(blockId, filtersOpen, setFiltersOpen, 'filtersOpen')
	useGlobalState(blockId, selectedPost, setSelectedPost, 'selectedPost')
	useGlobalState(blockId, filtersCount, setFiltersCount, 'filtersCount')

	const handleMapToggle = useCallback(
		(e: MouseEvent<HTMLButtonElement>) => {
			e.preventDefault()
			setMobileIsMapDisplayed(!mobileIsMapDisplayed)
		},
		[mobileIsMapDisplayed]
	)

	const handleFiltersToggle = useCallback(
		(e: MouseEvent<HTMLButtonElement>) => {
			e.preventDefault()
			setFiltersOpen(true)

			if (Object.keys(selectedPost).length) {
				setSelectedPost({})
			}
		},
		[selectedPost]
	)

	if (!hasSidebar && !hasFilters) return null

	return (
		<>
			{hasSidebar && (
				<button
					aria-label={mobileIsMapDisplayed ? __('See the list', 'mappps') : __('See the map', 'mappps')}
					className={`custom-button custom-button__only-icon toggles__${mobileIsMapDisplayed ? 'list' : 'map'}`}
					title={mobileIsMapDisplayed ? __('See the list', 'mappps') : __('See the map', 'mappps')}
					onClick={handleMapToggle}
				>
					<span className={`icon-mappps-${mobileIsMapDisplayed ? 'list' : 'map'}`} />
					<span className="screen-reader-text">{mobileIsMapDisplayed ? __('See the list', 'mappps') : __('See the map', 'mappps')}</span>
				</button>
			)}

			{hasFilters && (
				<button
					aria-label={__('Open filters', 'mappps')}
					className="custom-button custom-button__only-icon toggles__filters"
					title={__('Open filters', 'mappps')}
					onClick={handleFiltersToggle}
				>
					<span className="icon-mappps-filter" />
					<span className="screen-reader-text">{__('Open filters', 'mappps')}</span>
					{!!filtersCount && <span className="counter">{filtersCount}</span>}
				</button>
			)}
		</>
	)
}

export default memo(Main)
