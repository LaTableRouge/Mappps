import { useState } from '@wordpress/element'

import useGlobalState from '../../../../src/helpers/scripts/use-global-state'
import useResizeObserver from '../../../../src/helpers/scripts/use-resize-observer'
import type { MapPost, SelectedPost, SelectedSearchResult } from '../../../../src/types/map'
import Map from './components/Map'
import type { MapAttributes } from './types'

type MainProps = {
	attributes: MapAttributes
	blockId?: string
	inEditor?: boolean
	queriedPosts: MapPost[]
}

export default function Main({ attributes, blockId, inEditor = false, queriedPosts }: MainProps) {
	// State management
	const [isMobileView, setIsMobileView] = useState(false)
	const [popupOffset, setPopupOffset] = useState(0)
	const [posts, setPosts] = useState<MapPost[] | false>(false)
	const [selectedPost, setSelectedPost] = useState<SelectedPost>({})
	const [selectedSearchResult, setSelectedSearchResult] = useState<SelectedSearchResult>({})

	// Global state handlers
	useGlobalState(blockId, posts, setPosts, 'posts')
	useGlobalState(blockId, selectedPost, setSelectedPost, 'selectedPost', () => {
		if (Object.keys(selectedPost).length) {
			document.dispatchEvent(
				new CustomEvent('mppps-filtersOpen', {
					detail: {
						id: blockId,
						filtersOpen: false
					}
				})
			)
		}
		return false
	})
	useGlobalState(blockId, selectedSearchResult, setSelectedSearchResult, 'selectedSearchResult')

	// Container query check + popup size for the marker offset (cqw is not a px value)
	const handleResize = useResizeObserver<HTMLDivElement>((node) => {
		const ancestorBlock = node.closest('.wp-block-mppps-mappps-blocks .responsive-wrapper')
		if (!ancestorBlock) return

		const isMobile = !!ancestorBlock.ownerDocument.defaultView?.getComputedStyle(ancestorBlock).getPropertyValue('--is-mobile').length
		setIsMobileView(isMobile)

		const detailsPopup = ancestorBlock.querySelector('.wp-block-mppps-post-details')
		if (!detailsPopup) return

		const dir = detailsPopup.ownerDocument.defaultView?.getComputedStyle(detailsPopup, null).getPropertyValue('direction')

		if (isMobile) {
			setPopupOffset(detailsPopup.clientHeight * -1)
		} else if (dir === 'rtl') {
			setPopupOffset(detailsPopup.clientWidth * -1)
		} else {
			setPopupOffset(detailsPopup.clientWidth)
		}
	})

	return (
		<div ref={handleResize}>
			<Map
				boundsPadding={attributes.selectedBoundsPadding}
				canZoomToMarker={attributes.canZoomToMarker}
				cluster={attributes.isClustered}
				clusterSize={attributes.selectedMarkerClusterSize}
				customMarkerClusterIcon={attributes.selectedMarkerClusterIcon}
				customMarkerGeolocationIcon={attributes.selectedMarkerGeolocationIcon}
				customMarkerIcon={attributes.selectedMarkerIcon}
				customMarkerSearchIcon={attributes.selectedMarkerSearchIcon}
				inEditor={inEditor}
				isGeolocated={attributes.isGeolocated}
				isMobileView={isMobileView}
				markerOffset={popupOffset}
				markerShadow={attributes.haveShadow}
				markerSize={attributes.selectedMarkerSize}
				maxMarkerZoom={attributes.selectedMaxMarkerZoom}
				maxZoom={attributes.selectedMaxZoom}
				posts={posts && posts.length ? posts : queriedPosts}
				selectedPost={selectedPost}
				selectedSearchResult={selectedSearchResult}
				selectedTiles={attributes.selectedMapTiles}
				setSelectedPost={setSelectedPost}
				setSelectedSearchResult={setSelectedSearchResult}
				useIndividualMarkerPictures={attributes.useIndividualMarkerPictures}
			/>
		</div>
	)
}
