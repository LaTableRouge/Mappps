import { createRef, useEffect, useRef, useState } from '@wordpress/element'
import type { CSSProperties, RefObject } from 'react'

import useResizeObserver from '../../../../src/helpers/scripts/use-resize-observer'
import type { PostMarker, SelectedSearchResult } from '../../../../src/types/map'
import { sortStickyPosts } from './common/functions'
import Filters from './components/Filters'
import Loader from './components/Loader'
import Map from './components/Map'
import Popups from './components/Popups'
import Sidebar from './components/Sidebar'
import Toggles from './components/Toggles'
import type { LegacyFilters, LegacyPost, LegacyPostTerms, MapppsAttributes, SelectedLegacyPost } from './types'
import CreateFilters from './utils/CreateFilters'
import FilterPosts from './utils/FilterPosts'
import GetFilterCount from './utils/GetFiltersCount'
import GetSelectedPostTerms from './utils/GetSelectedPostTerms'

// Container query check: `--is-mobile` is only defined under the mobile breakpoint
const isMobileWrapper = (node: Element): boolean => !!node.ownerDocument.defaultView?.getComputedStyle(node).getPropertyValue('--is-mobile').length

type MainProps = {
	attributes: MapppsAttributes
	inEditor?: boolean
	isSelected?: boolean
	queriedPosts: LegacyPost[]
}

export default function Main({ attributes, inEditor = false, isSelected, queriedPosts }: MainProps) {
	// NEED: queriedPosts

	// ----------States that aren't stored by Wordrpess
	// They are only usefull for the preview
	const [selectedPost, setSelectedPost] = useState<SelectedLegacyPost>({}) // a single post selected on click marker/post template
	const [selectedPostTerms, setSelectedPostTerms] = useState<LegacyPostTerms>([]) // the associated terms of the selected post
	const [selectedSearchResult, setSelectedSearchResult] = useState<SelectedSearchResult>({}) // OSM selected search result (ex: Paris)
	const [mobileIsMapDisplayed, setMobileIsMapDisplayed] = useState(true) // mobile toggle
	const [filters, setFilters] = useState<LegacyFilters>({}) // filters object
	const [filtersOpen, setFiltersOpen] = useState(false) // filters open/close state
	const [searchValue, setSearchValue] = useState('') // search value
	const [popupOffset, setPopupOffset] = useState(0) // The height of the whole block
	const [isMobileView, setIsMobileView] = useState(false) // The height of the whole block
	const [wrapperHeight, setWrapperHeight] = useState(0) // The height of the whole block
	// ----------

	// ---------- Other variables
	let posts: LegacyPost[] = []
	let filtersList: LegacyFilters = {}
	if (attributes.selectedPosts.length) {
		posts = queriedPosts.filter((post) => attributes.selectedPosts.includes(`${post.id}`))
	}

	if (attributes.displayFilters) {
		filtersList = CreateFilters(attributes.categories, attributes.taxonomies, posts)
		posts = FilterPosts(posts, filters, searchValue)
	}

	if (attributes.putStickyFirst) {
		posts = sortStickyPosts(posts)
	}

	const tempFilters = Object.keys(filters).length ? filters : filtersList
	const filtersCount = GetFilterCount(tempFilters)

	// Get the terms of the selected post
	useEffect(() => {
		if ('id' in selectedPost) {
			setSelectedPostTerms(GetSelectedPostTerms(selectedPost as LegacyPost, attributes.taxonomies, attributes.categories))
		}
	}, [selectedPost])
	// ----------

	// ---------- Refs
	// Create ref for markers & article (in the sidebar) for better association when clicking
	const markerRefs = useRef<RefObject<PostMarker>[]>([])
	markerRefs.current = posts.map((_, i) => markerRefs.current[i] ?? createRef<PostMarker>())
	const postRefs = useRef<RefObject<HTMLElement>[]>([])
	postRefs.current = posts.map((_, i) => postRefs.current[i] ?? createRef<HTMLElement>())

	// Check if the wrapper is in mobile view (container query check)
	const wrapperRef = useResizeObserver<HTMLDivElement>((node) => {
		setIsMobileView(isMobileWrapper(node))
		setWrapperHeight(node.clientHeight)
	})

	// Set the popup size for the marker offset (needed because cqw is not a px value)
	const popupRef = useResizeObserver<HTMLDivElement>((node) => {
		const dir = node.ownerDocument.defaultView?.getComputedStyle(node, null).getPropertyValue('direction')
		// Read the wrapper directly: the `isMobileView` state may not be updated yet
		const wrapper = node.closest<HTMLElement>('.responsive-wrapper')

		if (wrapper && isMobileWrapper(wrapper)) {
			setPopupOffset(node.clientHeight * -1)
		} else if (dir === 'rtl') {
			setPopupOffset(node.clientWidth * -1)
		} else {
			setPopupOffset(node.clientWidth)
		}
	})
	// ----------

	return (
		<>
			<div
				ref={wrapperRef}
				className="responsive-wrapper"
				data-filters-open={filtersOpen}
				data-is-mobile={isMobileView}
				data-mobile-map-display={mobileIsMapDisplayed}
				data-selected-post={!!Object.keys(selectedPost).length}
				style={{ '--wrapper-height': `${wrapperHeight}px` } as CSSProperties}
			>
				{attributes.selectedDisplayType === 'full' && !!posts.length && (
					<Sidebar
						displayFilters={attributes.displayFilters}
						displaySearch={attributes.displaySearch}
						filtersOpen={filtersOpen}
						limitedSearch={attributes.limitedSearch}
						postRefs={postRefs}
						posts={posts}
						selectedFiltersCounter={filtersCount}
						selectedPost={selectedPost}
						setFiltersOpen={setFiltersOpen}
						setMobileIsMapDisplayed={setMobileIsMapDisplayed}
						setSearchValue={setSearchValue}
						setSelectedPost={setSelectedPost}
						setSelectedSearchResult={setSelectedSearchResult}
					/>
				)}

				{!!posts.length && (
					<>
						<Map
							boundsPadding={attributes.selectedBoundsPadding}
							canZoomToMarker={attributes.canZoomToMarker}
							cluster={attributes.isClustered}
							clusterSize={attributes.selectedMarkerClusterSize}
							displaySearch={attributes.displaySearch}
							inEditor={inEditor}
							isGeolocated={attributes.isGeolocated}
							isMobileView={isMobileView}
							limitedSearch={attributes.limitedSearch}
							markerOffset={popupOffset}
							markerRefs={markerRefs}
							markerShadow={attributes.haveShadow}
							markerSize={attributes.selectedMarkerSize}
							maxMarkerZoom={attributes.selectedMaxMarkerZoom}
							maxZoom={attributes.selectedMaxZoom}
							mobileIsMapDisplayed={mobileIsMapDisplayed}
							postRefs={postRefs}
							posts={posts}
							selectedPost={selectedPost}
							selectedSearchResult={selectedSearchResult}
							selectedTiles={attributes.selectedMapTiles}
							setFiltersOpen={setFiltersOpen}
							setSelectedPost={setSelectedPost}
							setSelectedSearchResult={setSelectedSearchResult}
						/>

						{attributes.selectedDisplayType === 'full' && attributes.displayFilters && (
							<Filters filtersOpen={filtersOpen} setFilters={setFilters} setFiltersOpen={setFiltersOpen} tempFilters={tempFilters} />
						)}

						{attributes.selectedDisplayType === 'full' && !!posts.length && (
							<Popups
								isMobileView={isMobileView}
								popupRef={popupRef}
								posts={posts}
								selectedPost={selectedPost}
								selectedPostTerms={selectedPostTerms}
								setSelectedPost={setSelectedPost}
							/>
						)}

						{isMobileView && (
							<Toggles
								displayFilters={attributes.displayFilters}
								hasSidebar={attributes.selectedDisplayType === 'full'}
								mobileIsMapDisplayed={mobileIsMapDisplayed}
								selectedFiltersCounter={filtersCount}
								setFiltersOpen={setFiltersOpen}
								setMobileIsMapDisplayed={setMobileIsMapDisplayed}
								setSelectedPost={setSelectedPost}
							/>
						)}
					</>
				)}
			</div>

			<Loader hasPosts={!!queriedPosts.length} inEditor={inEditor} isSelected={isSelected} />
		</>
	)
}
