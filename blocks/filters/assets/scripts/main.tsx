import { useEffect, useState } from '@wordpress/element'

import useGlobalState from '../../../../src/helpers/scripts/use-global-state'
import type { FiltersTerms, QueriedPost } from '../../../../src/types/blocks'
import Filters from './components/Filters'
import FilterPosts from './utils/FilterPosts'

type MainProps = {
	blockId?: string
	filtersTerms?: FiltersTerms
	queriedPosts: QueriedPost[]
}

export default function Main({ blockId, filtersTerms, queriedPosts }: MainProps) {
	// State management
	const [filters, setFilters] = useState<FiltersTerms>({})
	const [filtersOpen, setFiltersOpen] = useState(false)
	const [searchValue, setSearchValue] = useState('')
	const [selectedPost, setSelectedPost] = useState<Record<string, unknown>>({})
	const [posts, setPosts] = useState<QueriedPost[]>([])
	const [filtersCount, setFiltersCount] = useState(0)

	// Global state handlers
	useGlobalState(blockId, filtersOpen, setFiltersOpen, 'filtersOpen')
	useGlobalState(blockId, searchValue, setSearchValue, 'searchValue')
	useGlobalState(blockId, selectedPost, setSelectedPost, 'selectedPost')
	useGlobalState(blockId, posts, setPosts, 'posts')
	useGlobalState(blockId, filtersCount, setFiltersCount, 'filtersCount', () => {
		// Remove selectedPost if a filter is selected
		if (Object.keys(selectedPost).length) {
			document.dispatchEvent(
				new CustomEvent('mppps-selectedPost', {
					detail: {
						id: blockId,
						selectedPost: {}
					}
				})
			)
		}
		return false
	})

	const filtersList = filtersTerms ?? {}
	const tempFilters = Object.keys(filters).length ? filters : filtersList

	useEffect(() => {
		setPosts(FilterPosts(queriedPosts, tempFilters, searchValue))
	}, [searchValue])

	return (
		<Filters
			filtersOpen={filtersOpen}
			posts={queriedPosts}
			queriedPosts={queriedPosts}
			searchValue={searchValue}
			setFilters={setFilters}
			setFiltersCount={setFiltersCount}
			setFiltersOpen={setFiltersOpen}
			setPosts={setPosts}
			tempFilters={tempFilters}
		/>
	)
}
