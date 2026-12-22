import { store as coreStore } from '@wordpress/core-data'
import { useSelect } from '@wordpress/data'

import type { LegacyPost } from '../types'

type PostRecord = Omit<LegacyPost, 'meta'> & {
	meta?: Partial<LegacyPost['meta']> & { mappps_lat?: string | number; mappps_lng?: string | number }
	acf?: { mappps_lat?: string | number; mappps_lng?: string | number }
}

export type PostsResult = {
	resolved: boolean
	posts: LegacyPost[]
}

// Get posts/records by Post Types, Taxonomies & Categories
export default function GetPosts(postType = '', taxonomies: string[] = [], categories: string[] = []): PostsResult {
	const { globRecords, resolvedCounter } = useSelect(
		(select) => {
			const { getEntityRecords, hasFinishedResolution } = select(coreStore)
			const records: PostRecord[] = []
			let currentResolvedCounter = 0

			taxonomies.forEach((taxonomy) => {
				const args: Record<string, unknown> = {
					per_page: -1,
					status: 'publish',
					tax_relation: 'OR',
					_embed: '',
					[taxonomy]: categories
				}

				const taxonomyRecords = getEntityRecords('postType', postType, args) as PostRecord[] | null
				const taxonomyResolved = hasFinishedResolution('getEntityRecords', ['postType', postType, args]) as boolean

				if (taxonomyResolved) {
					currentResolvedCounter++

					if (taxonomyRecords && taxonomyRecords.length) {
						records.push(...taxonomyRecords)
					}
				}
			})

			return { globRecords: records, resolvedCounter: currentResolvedCounter }
		},
		[postType, categories, taxonomies]
	)

	let filteredGlobRecords: LegacyPost[] = []
	if (globRecords && globRecords.length) {
		// Put ACF/SCF coordinates fields and mappps_lat/mappps_lng meta fields in the corresponding meta fields.
		filteredGlobRecords = globRecords
			.map((record) => {
				// Ensure meta object exists.
				const normalizedMeta = record.meta ? { ...record.meta } : {}

				// Use mappps_lat/mappps_lng meta fields if lat/lng are not available.
				if ((!normalizedMeta.lat || !normalizedMeta.lng) && normalizedMeta.mappps_lat && normalizedMeta.mappps_lng) {
					normalizedMeta.lat = Number(normalizedMeta.mappps_lat)
					normalizedMeta.lng = Number(normalizedMeta.mappps_lng)
				}

				// Handle ACF/SCF coordinates fields.
				if (record.acf?.mappps_lat && record.acf?.mappps_lng) {
					normalizedMeta.lat = Number(record.acf.mappps_lat)
					normalizedMeta.lng = Number(record.acf.mappps_lng)
				}

				return {
					...record,
					meta: normalizedMeta
				} as LegacyPost
			})
			.filter((record) => !!record.meta.lat && !!record.meta.lng)
	}

	return {
		resolved: taxonomies.length === resolvedCounter,
		posts: [...new Set(filteredGlobRecords)] // remove duplicates
	}
}
