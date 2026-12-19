/**
 * WordPress dependencies
 */
import { store as blocksStore } from '@wordpress/blocks'
import { store as coreStore } from '@wordpress/core-data'
import { useSelect } from '@wordpress/data'
import { useMemo } from '@wordpress/element'
import { __ } from '@wordpress/i18n'

/** @typedef {import('@wordpress/components/build-types/query-controls/types').OrderByOption} OrderByOption */

/**
 * @typedef IHasNameAndId
 * @property {string|number} id   The entity's id.
 * @property {string}        name The entity's name.
 */

/**
 * The object used in Query block that contains info and helper mappings
 * from an array of IHasNameAndId objects.
 *
 * @typedef {Object} QueryEntitiesInfo
 * @property {IHasNameAndId[]}               entities  The array of entities.
 * @property {Object<string, IHasNameAndId>} mapById   Object mapping with the id as key and the entity as value.
 * @property {Object<string, IHasNameAndId>} mapByName Object mapping with the name as key and the entity as value.
 * @property {string[]}                      names     Array with the entities' names.
 */

/**
 * Returns a helper object with mapping from Objects that implement
 * the `IHasNameAndId` interface. The returned object is used for
 * integration with `FormTokenField` component.
 *
 * @param {IHasNameAndId[]} entities The entities to extract of helper object.
 * @return {QueryEntitiesInfo} The object with the entities information.
 */
export const getEntitiesInfo = (entities) => {
	const mapping = entities?.reduce(
		(accumulator, entity) => {
			const { mapById, mapByName, names } = accumulator
			mapById[entity.id] = entity
			mapByName[entity.name] = entity
			names.push(entity.name)
			return accumulator
		},
		{ mapById: {}, mapByName: {}, names: [] }
	)
	return {
		entities,
		...mapping
	}
}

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
		const filteredPostTypes = getPostTypes({ per_page: -1 })?.filter(({ slug, viewable }) => viewable && !excludedPostTypes.includes(slug))
		return filteredPostTypes
	}, [])

	const postTypeRestBaseMap = useMemo(() => {
		if (!postTypes?.length) {
			return {}
		}
		return postTypes.reduce((accumulator, type) => {
			accumulator[type.slug] = type.rest_base
			return accumulator
		}, {})
	}, [postTypes])
	const postTypeRestNamespaceMap = useMemo(() => {
		if (!postTypes?.length) {
			return {}
		}
		return postTypes.reduce((accumulator, type) => {
			accumulator[type.slug] = type.rest_namespace
			return accumulator
		}, {})
	}, [postTypes])

	const postTypesTaxonomiesMap = useMemo(() => {
		if (!postTypes?.length) {
			return
		}
		return postTypes.reduce((accumulator, type) => {
			accumulator[type.slug] = type.taxonomies
			return accumulator
		}, {})
	}, [postTypes])

	const postTypesSelectOptions = useMemo(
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
		return postTypes.reduce((accumulator, type) => {
			accumulator[type.slug] = type.supports?.['post-formats'] || false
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
 * @param {string} postType The post type from which to retrieve the associated taxonomies.
 * @return {Object[]} An array of the associated taxonomies.
 */
export const useTaxonomies = (postType) => {
	const taxonomies = useSelect(
		(select) => {
			const { getPostType, getTaxonomies } = select(coreStore)
			// Does the post type have taxonomies?
			if (getPostType(postType)?.taxonomies?.length > 0) {
				return getTaxonomies({
					type: postType,
					per_page: -1
				})
			}
			return []
		},
		[postType]
	)
	return useMemo(() => {
		return taxonomies?.filter(({ visibility }) => !!visibility?.publicly_queryable)
	}, [taxonomies])
}

/**
 * Hook that returns the taxonomies associated with a specific post type.
 *
 * @param {string} postType The post type from which to retrieve the associated taxonomies.
 * @return {Object[]} An array of the associated taxonomies.
 */
export const useTerms = (taxonomies = []) => {
	const { records, resolvedCounter } = useSelect(
		(select) => {
			const { getEntityRecords, hasFinishedResolution } = select('core')
			const groupsArgs = { per_page: -1 }

			const records = []
			let resolvedCounter = 0

			taxonomies.forEach((taxonomy) => {
				const record = getEntityRecords('taxonomy', taxonomy, groupsArgs)
				const resolved = hasFinishedResolution('getEntityRecords', ['taxonomy', taxonomy, groupsArgs])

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
		const result = {}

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
 * @param {string} postType The post type to check.
 * @return {OrderByOption[]} List of order options.
 */
export function useOrderByOptions(postType) {
	const supportsCustomOrder = useSelect(
		(select) => {
			const type = select(coreStore).getPostType(postType)
			return !!type?.supports?.['page-attributes']
		},
		[postType]
	)

	return useMemo(() => {
		const orderByOptions = [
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
 * @param {Object} attributes Block attributes.
 * @return {string[]} An array of the query attributes.
 */
export function useAllowedControls(attributes) {
	return useSelect(
		(select) => select(blocksStore).getActiveBlockVariation('core/query', attributes)?.allowedControls,

		[attributes]
	)
}
export function isControlAllowed(allowedControls, key) {
	// Every controls is allowed if the list is not defined.
	if (!allowedControls) {
		return true
	}
	return allowedControls.includes(key)
}
