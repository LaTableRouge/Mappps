import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css'
import 'leaflet-defaulticon-compatibility'
import 'leaflet/dist/leaflet.css'
import 'leaflet-gesture-handling/dist/leaflet-gesture-handling.css'
import '../../../src/helpers/scripts/leaflet.markercluster/dist/MarkerCluster.css'
import './styles/view.scss'

import { fetchRecords, normalizeMapPost } from '../../../src/helpers/scripts/functions'
import type { RawMapPost } from '../../../src/types/map'
import Filters from './scripts/components/view/filters'
import FiltersToggle from './scripts/components/view/filters-toggle'
import Loader from './scripts/components/view/loader'
import Map from './scripts/components/view/map'
import MobileToggles from './scripts/components/view/mobile-toggles'
import PostDetails from './scripts/components/view/post-details'
import PostTemplate from './scripts/components/view/post-template'
import SearchBar from './scripts/components/view/search-bar'
import type { MapppsBlocksAttributes } from './scripts/types'

window.addEventListener('DOMContentLoaded', () => {
	const blocks = document.querySelectorAll<HTMLElement>('.wp-block-mppps-mappps-blocks:not(.is-init)')
	if (blocks.length) {
		blocks.forEach((parentBlock) => {
			parentBlock.classList.add('is-init')

			// Serialized by the block save()
			const attributes: MapppsBlocksAttributes = JSON.parse(parentBlock.dataset.attributes ?? '{}')
			const blockId = attributes.blockId
			const postIDs = attributes.selectedPosts
			const restNamespace = attributes.postTypeRestNamespace
			const restBase = attributes.postTypeRestBase
			const stickyParams = attributes.stickyParams
			const order = attributes.orderParams || 'desc'
			const orderBy = attributes.orderByParams || 'date'
			const stickyObject: { sticky?: boolean; ignore_sticky?: boolean } = {
				sticky: false,
				ignore_sticky: false
			}
			if (stickyParams === 'ignore') {
				delete stickyObject.sticky
				stickyObject.ignore_sticky = true
			} else {
				delete stickyObject.ignore_sticky
				stickyObject.sticky = stickyParams === 'only'
			}

			if (postIDs.length && restBase && restNamespace) {
				const args = {
					per_page: postIDs.length,
					include: postIDs,
					order: order,
					orderby: orderBy,
					...stickyObject
				}
				// URLSearchParams only takes strings (arrays become comma-separated lists, as before)
				const searchParams = new URLSearchParams(Object.entries(args).map(([key, value]) => [key, String(value)]))

				fetchRecords<RawMapPost>(`${fw_data.rest_url}${restNamespace}/${restBase}?${searchParams}`).then((restRecords) => {
					if (!restRecords.length) {
						// Nothing to display: hide the loader instead of spinning forever
						Loader(parentBlock)
						return
					}

					// Put ACF/SCF coordinates fields and mappps_lat/mappps_lng meta fields in the corresponding meta fields
					const records = restRecords.map(normalizeMapPost)

					const resizeObserver = new ResizeObserver(() => {
						parentBlock.style.setProperty('--wrapper-height', `${parentBlock.clientHeight}px`)
					})
					resizeObserver.observe(parentBlock)

					document.addEventListener('mppps-mobileIsMapDisplayed', (e) => {
						const details = e.detail
						if (details.id === blockId) {
							parentBlock.setAttribute('data-mobile-map-display', `${details.mobileIsMapDisplayed}`)
						}
					})

					document.addEventListener('mppps-filtersOpen', (e) => {
						const details = e.detail
						if (details.id === blockId) {
							parentBlock.setAttribute('data-filters-open', `${details.filtersOpen}`)
						}
					})

					// Filters rendering
					Filters(blockId, parentBlock, records, attributes)

					// Filters toggle rendering
					FiltersToggle(blockId, parentBlock)

					// Map rendering
					Map(blockId, parentBlock, records)

					// SearchBar rendering
					SearchBar(blockId, parentBlock)

					// Post Template rendering
					PostTemplate(blockId, parentBlock, records)

					// Post Details rendering
					PostDetails(blockId, parentBlock)

					// Mobile toggles rendering
					MobileToggles(blockId, parentBlock)

					// Loader rendering (!! always in last !!)
					Loader(parentBlock)
				})
			}
		})
	}
})
