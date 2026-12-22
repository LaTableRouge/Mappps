/**
 * WordPress dependencies
 */
import { store as blocksStore } from '@wordpress/blocks'
import { store as coreStore } from '@wordpress/core-data'
import { useSelect } from '@wordpress/data'
import { useMemo } from '@wordpress/element'
import { __ } from '@wordpress/i18n'

import type { QueryPostType, QueryTaxonomy, QueryTerms, SelectOption } from '../types'

/**
 * Returns a helper object that contains:
 * 1. An `options` object from the available post types, to be passed to a `SelectControl`.
 * 2. A helper map with available taxonomies per post type.
 * 3. A helper map with post format support per post type.
 *
 * @return {Object} The helper object related to post types.
 */
export const usePostTypes = () => {
	const postTypes = useSelect((select) => {
		const { getPostTypes } = select(coreStore)
		const excludedPostTypes = ['attachment']
		const allPostTypes = getPostTypes({ per_page: -1 }) as QueryPostType[] | null
		return allPostTypes?.filter(({ slug, viewable }) => viewable && !excludedPostTypes.includes(slug))
	}, [])

	const postTypeRestBaseMap = useMemo(() => {
		if (!postTypes?.length) {
			return {}
		}
		return postTypes.reduce<Record<string, string>>((accumulator, type) => {
			accumulator[type.slug] = type.rest_base
			return accumulator
		}, {})
	}, [postTypes])
	const postTypeRestNamespaceMap = useMemo(() => {
		if (!postTypes?.length) {
			return {}
		}
		return postTypes.reduce<Record<string, string>>((accumulator, type) => {
			accumulator[type.slug] = type.rest_namespace
			return accumulator
		}, {})
	}, [postTypes])

	const postTypesTaxonomiesMap = useMemo(() => {
		if (!postTypes?.length) {
			return {}
		}
		return postTypes.reduce<Record<string, string[]>>((accumulator, type) => {
			accumulator[type.slug] = type.taxonomies
			return accumulator
		}, {})
	}, [postTypes])

	const postTypesSelectOptions = useMemo<SelectOption[]>(
		() =>
			(postTypes || []).map(({ labels, slug }) => ({
				label: labels.singular_name,
				value: slug
			})),
		[postTypes]
	)

	const postTypeFormatSupportMap = useMemo(() => {
		if (!postTypes?.length) {
			return {}
		}
		return postTypes.reduce<Record<string, boolean>>((accumulator, type) => {
			accumulator[type.slug] = !!type.supports?.['post-formats']
			return accumulator
		}, {})
	}, [postTypes])

	return {
		postTypesTaxonomiesMap,
		postTypesSelectOptions,
		postTypeFormatSupportMap,
		postTypeRestBaseMap,
		postTypeRestNamespaceMap
	}
}

/**
 * Hook that returns the taxonomies associated with a specific post type.
 *
 * @param postType The post type from which to retrieve the associated taxonomies.
 * @return An array of the associated taxonomies.
 */
export const useTaxonomies = (postType: string): QueryTaxonomy[] | undefined => {
	const taxonomies = useSelect(
		(select) => {
			const { getPostType, getTaxonomies } = select(coreStore)
			// Does the post type have taxonomies?
			const type = getPostType(postType) as QueryPostType | undefined
			if (type?.taxonomies?.length) {
				return getTaxonomies({
					type: postType,
					per_page: -1
				}) as QueryTaxonomy[] | null
			}
			return [] as QueryTaxonomy[]
		},
		[postType]
	)
	return useMemo(() => {
		return taxonomies?.filter(({ visibility }) => !!visibility?.publicly_queryable)
	}, [taxonomies])
}

type TermRecord = {
	id: number
	link: string
	name: string
	taxonomy: string
}

/**
 * Hook that returns the terms of the given taxonomies, keyed by taxonomy slug.
 *
 * @param taxonomies The taxonomy slugs.
 * @return The terms and whether every taxonomy has resolved.
 */
export const useTerms = (taxonomies: string[] = []): { terms: QueryTerms; resolved: boolean } => {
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

	const terms = useMemo(() => {
		const result: QueryTerms = {}

		if (records?.length) {
			const flatArray = records.flat()

			flatArray.forEach(({ id, link, name, taxonomy }) => {
				if (!result[taxonomy]) {
					result[taxonomy] = []
				}
				result[taxonomy].push({ name, id, link })
			})
		}

		return result
	}, [records])

	return {
		terms,
		resolved: taxonomies.length === resolvedCounter
	}
}

/**
 * List of avaiable options to order by.
 *
 * @param postType The post type to check.
 * @return List of order options.
 */
export function useOrderByOptions(postType: string): SelectOption[] {
	const supportsCustomOrder = useSelect(
		(select) => {
			const type = select(coreStore).getPostType(postType) as QueryPostType | undefined
			return !!type?.supports?.['page-attributes']
		},
		[postType]
	)

	return useMemo(() => {
		const orderByOptions: SelectOption[] = [
			{
				label: __('Newest to oldest', 'mappps'),
				value: 'date/desc'
			},
			{
				label: __('Oldest to newest', 'mappps'),
				value: 'date/asc'
			},
			{
				/* translators: Label for ordering posts by title in ascending order. */
				label: __('A → Z', 'mappps'),
				value: 'title/asc'
			},
			{
				/* translators: Label for ordering posts by title in descending order. */
				label: __('Z → A', 'mappps'),
				value: 'title/desc'
			}
		]

		if (supportsCustomOrder) {
			orderByOptions.push(
				{
					/* translators: Label for ordering posts by ascending menu order. */
					label: __('Ascending by order', 'mappps'),
					value: 'menu_order/asc'
				},
				{
					/* translators: Label for ordering posts by descending menu order. */
					label: __('Descending by order', 'mappps'),
					value: 'menu_order/desc'
				}
			)
		}

		return orderByOptions
	}, [supportsCustomOrder])
}

/**
 * Hook that returns the query properties' names defined by the active
 * block variation, to determine which block's filters to show.
 *
 * @param attributes Block attributes.
 * @return An array of the query attributes.
 */
export function useAllowedControls(attributes: Record<string, unknown>): string[] | undefined {
	return useSelect(
		(select) => (select(blocksStore).getActiveBlockVariation('core/query', attributes) as { allowedControls?: string[] } | undefined)?.allowedControls,

		[attributes]
	)
}
export function isControlAllowed(allowedControls: string[] | undefined, key: string): boolean {
	// Every controls is allowed if the list is not defined.
	if (!allowedControls) {
		return true
	}
	return allowedControls.includes(key)
}
