import { __ } from '@wordpress/i18n'
import type { MutableRefObject, RefObject } from 'react'

import type { SelectedSearchResult } from '../../../../../src/types/map'
import type { LegacyPost, SelectedLegacyPost } from '../types'
import Article from './sidebar/Article'
import Search from './sidebar/Search'

type SidebarProps = {
	displayFilters: boolean
	displaySearch: boolean
	filtersOpen: boolean
	limitedSearch: boolean
	postRefs: MutableRefObject<RefObject<HTMLElement>[]>
	posts: LegacyPost[]
	selectedFiltersCounter: number
	selectedPost: SelectedLegacyPost
	setFiltersOpen: (isOpen: boolean) => void
	setMobileIsMapDisplayed: (isDisplayed: boolean) => void
	setSearchValue: (value: string) => void
	setSelectedPost: (post: SelectedLegacyPost) => void
	setSelectedSearchResult: (result: SelectedSearchResult) => void
}

export default function Sidebar({
	displayFilters,
	displaySearch,
	filtersOpen,
	limitedSearch,
	postRefs,
	posts,
	selectedFiltersCounter,
	selectedPost,
	setFiltersOpen,
	setMobileIsMapDisplayed,
	setSearchValue,
	setSelectedPost,
	setSelectedSearchResult
}: SidebarProps) {
	return (
		<aside className="mappps__sidebar">
			<header className="sidebar__heading">
				{displaySearch && (
					<Search
						limitedSearch={limitedSearch}
						setMobileIsMapDisplayed={setMobileIsMapDisplayed}
						setSearchValue={setSearchValue}
						setSelectedSearchResult={setSelectedSearchResult}
					/>
				)}

				{displayFilters && (
					<>
						<div className="sidebar__filters-wrapper">
							<button
								aria-label={filtersOpen ? __('Close filters', 'mappps') : __('Open filters', 'mappps')}
								className="custom-button custom-button__with-icon filters-wrapper__toggle"
								title={filtersOpen ? __('Close filters', 'mappps') : __('Open filters', 'mappps')}
								onClick={(e) => {
									e.preventDefault()

									setFiltersOpen(!filtersOpen)
									setSelectedPost({})
								}}
							>
								{__('Filters', 'mappps')}
								{!!selectedFiltersCounter && <span className="counter">{selectedFiltersCounter}</span>}
								<span className="icon-mappps-filter"></span>
							</button>
						</div>
					</>
				)}
			</header>

			<div className="sidebar__articles-wrapper">
				{posts.map((post, index) => (
					<Article
						key={index}
						post={post}
						postRef={postRefs.current[index]}
						selectedPost={selectedPost}
						setFiltersOpen={setFiltersOpen}
						setMobileIsMapDisplayed={setMobileIsMapDisplayed}
						setSelectedPost={setSelectedPost}
					/>
				))}
			</div>
		</aside>
	)
}
