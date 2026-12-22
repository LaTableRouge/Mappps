import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css'
import 'leaflet-defaulticon-compatibility'
import 'leaflet/dist/leaflet.css'
import 'leaflet-gesture-handling/dist/leaflet-gesture-handling.css'
import '../../../src/helpers/scripts/leaflet.markercluster/dist/MarkerCluster.css'

import { createRoot } from '@wordpress/element'

import { fetchRecords } from '../../../src/helpers/scripts/functions'
import Main from './scripts/main'
import type { LegacyPost, MapppsAttributes } from './scripts/types'

type RestRecord = Omit<LegacyPost, 'meta'> & {
	meta?: Partial<LegacyPost['meta']> & { mappps_lat?: string | number; mappps_lng?: string | number }
	acf?: { mappps_lat?: string | number; mappps_lng?: string | number }
}

window.addEventListener('DOMContentLoaded', () => {
	const blocks = document.querySelectorAll<HTMLElement>('.wp-block-mppps-mappps:not(.is-init)')
	if (blocks.length) {
		blocks.forEach((block) => {
			block.classList.add('is-init')
			const root = createRoot(block)
			const attributes = JSON.parse(block.dataset.attributes ?? '{}') as MapppsAttributes
			const postIDs = attributes.selectedPosts
			const restNamespace = attributes.postTypeRestNamespace
			const restBase = attributes.postTypeRestBase

			if (postIDs?.length && restBase && restNamespace) {
				const args = new URLSearchParams({
					per_page: String(postIDs.length),
					include: postIDs.join(','),
					_embed: ''
				})

				fetchRecords<RestRecord>(`${fw_data.rest_url}${restNamespace}/${restBase}?${args}`).then((data) => {
					if (!data.length) {
						// Nothing to display: hide the saved loader instead of spinning forever
						block.querySelector('.mappps__loader')?.setAttribute('data-has-posts', 'true')
						return
					}

					// Put ACF/SCF coordinates fields and mappps_lat/mappps_lng meta fields in the corresponding meta fields
					const records = data.map((record) => {
						// Ensure meta object exists
						if (!record.meta) {
							record.meta = {}
						}

						// Use mappps_lat/mappps_lng meta fields if lat/lng are not available
						if ((!record.meta.lat || !record.meta.lng) && record.meta.mappps_lat && record.meta.mappps_lng) {
							record.meta.lat = Number(record.meta.mappps_lat)
							record.meta.lng = Number(record.meta.mappps_lng)
						}

						// Handle ACF/SCF coordinates fields
						if (record.acf) {
							if (!!record.acf.mappps_lat && !!record.acf.mappps_lng) {
								record.meta.lat = Number(record.acf.mappps_lat)
								record.meta.lng = Number(record.acf.mappps_lng)
							}
						}

						return record as LegacyPost
					})

					root.render(<Main attributes={attributes} queriedPosts={records} />)
				})
			}
		})
	}
})
