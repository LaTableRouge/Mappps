import type { LegacyCategories, LegacyPost, LegacyPostTerms, LegacyTaxonomy } from '../types'

export default function GetSelectedPostTerms(post: LegacyPost, taxonomyList: LegacyTaxonomy[] = [], categoriesList: LegacyCategories = {}): LegacyPostTerms {
	const postTerms: LegacyPostTerms = []

	for (const taxonomy in categoriesList) {
		if (Object.hasOwnProperty.call(categoriesList, taxonomy)) {
			const associatedTaxonomy = taxonomyList.find((e) => e.slug === taxonomy)

			if (associatedTaxonomy && associatedTaxonomy.rest_base) {
				const { name, rest_base: restBase } = associatedTaxonomy
				const postTermIds = (post[restBase] ?? []) as number[]

				const categories = categoriesList[taxonomy].filter((category) => postTermIds.includes(category.id))

				if (categories.length) {
					postTerms.push({
						taxonomyName: name,
						categories: categories.map(({ link, name }) => ({ name, link }))
					})
				}
			}
		}
	}

	return postTerms
}
