import { store as coreStore } from '@wordpress/core-data'
import { useSelect } from '@wordpress/data'
import { useMemo } from '@wordpress/element'

import type { LegacyCategories } from '../types'

type TermRecord = {
	id: number
	link: string
	name: string
	taxonomy: string
}

export type CategoriesResult = {
	categories: LegacyCategories
	resolved: boolean
}

const CATEGORIES_TO_EXCLUDE = [1]

// Get categories by taxonomies
export default function GetCategories(taxonomies: string[] = []): CategoriesResult {
	// Always call the hooks (rules of hooks): an empty list simply resolves to no categories
	const { records, resolvedCounter } = useSelect(
		(select) => {
			const { getEntityRecords, hasFinishedResolution } = select(coreStore)
			const groupsArgs = { per_page: -1 }

			const records: TermRecord[][] = []
			let resolvedCounter = 0
			taxonomies.forEach((taxonomy) => {
				const record = getEntityRecords('taxonomy', taxonomy, groupsArgs) as TermRecord[] | null
				const resolved = hasFinishedResolution('getEntityRecords', ['taxonomy', taxonomy, groupsArgs]) as boolean

				if (resolved) {
					resolvedCounter++
					if (record) {
						records.push(record)
					}
				}
			})

			return { records, resolvedCounter }
		},
		[taxonomies]
	)

	const categories = useMemo(() => {
		const categories: LegacyCategories = {}

		if (records && records.length) {
			const filteredCategories = records.flat().filter((category) => !CATEGORIES_TO_EXCLUDE.includes(category.id))

			filteredCategories.forEach(({ id, link, name, taxonomy }) => {
				if (!categories[taxonomy]) {
					categories[taxonomy] = []
				}

				categories[taxonomy].push({ name, id, link })
			})
		}

		return categories
	}, [records])

	return {
		categories,
		resolved: taxonomies.length === resolvedCounter
	}
}
