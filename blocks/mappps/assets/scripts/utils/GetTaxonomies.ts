import { store as coreStore } from '@wordpress/core-data'
import { useSelect } from '@wordpress/data'

import type { LegacyTaxonomy } from '../types'

export type TaxonomiesResult = {
	taxonomies: LegacyTaxonomy[] | null
	resolved: boolean
}

// Get all the taxonomies by post types
export default function GetTaxonomies(postType = ''): TaxonomiesResult {
	const fetchedTaxonomies = useSelect(
		(select) => {
			const { getTaxonomies } = select(coreStore)
			return getTaxonomies({ type: postType }) as LegacyTaxonomy[] | null
		},
		[postType]
	)

	return {
		taxonomies: fetchedTaxonomies ? fetchedTaxonomies.map(({ name, rest_base, slug }) => ({ slug, name, rest_base })) : fetchedTaxonomies,
		resolved: fetchedTaxonomies !== null
	}
}
