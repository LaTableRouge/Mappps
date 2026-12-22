import { __experimentalToolsPanelItem as ToolsPanelItem, __experimentalVStack as VStack, FormTokenField } from '@wordpress/components'
import { useDebounce } from '@wordpress/compose'
import { store as coreStore } from '@wordpress/core-data'
import { useSelect } from '@wordpress/data'
import { useEffect, useState } from '@wordpress/element'
import { decodeEntities } from '@wordpress/html-entities'
import { __ } from '@wordpress/i18n'

import type { MapppsQuery } from '../../../types'
import type { QueryTaxonomy, SetQuery, TokenValue } from '../types'
import { useTaxonomies } from '../utils/utils'

type TermEntity = { id: number; name: string }
type TermToken = { id: number; value: string }

const EMPTY_TERMS: TermEntity[] = []
const EMPTY_TOKENS: TermToken[] = []
const EMPTY_SUGGESTIONS: string[] = []
const BASE_QUERY = {
	order: 'asc',
	_fields: 'id,name',
	context: 'view'
}

// Helper function to get the term id based on user input in terms `FormTokenField`.
const getTermIdByTermValue = (terms: TermEntity[] | null, termValue: TokenValue): number | undefined => {
	// Token objects come from the current value and already hold the term id.
	if (typeof termValue !== 'string') {
		return termValue.id === undefined ? undefined : Number(termValue.id)
	}

	// First we check for a case sensitive `term.name` match.
	const termId = terms?.find((term) => term.name === termValue)?.id
	if (termId) {
		return termId
	}

	/**
	 * Here we make an extra check for entered terms in a non case sensitive way,
	 * to match user expectations, due to `FormTokenField` behaviour that shows
	 * suggestions which are case insensitive.
	 *
	 * Although WP tries to discourage users to add terms with the same name (case insensitive),
	 * it's still possible if you manually change the name, as long as the terms have different slugs.
	 * In this edge case we always apply the first match from the terms list.
	 */
	const termValueLower = termValue.toLocaleLowerCase()
	return terms?.find((term) => term.name.toLocaleLowerCase() === termValueLower)?.id
}

export function FormTokenTaxonomy({ onChange, query }: { onChange: SetQuery; query: MapppsQuery }) {
	const { postType, taxQuery } = query

	const taxonomies = useTaxonomies(postType)
	if (!taxonomies || taxonomies.length === 0) {
		return null
	}

	return (
		<ToolsPanelItem
			hasValue={() => Object.values(taxQuery || {}).some((terms) => !!terms.length)}
			label={__('Taxonomies', 'mappps')}
			onDeselect={() => onChange({ taxQuery: null })}
		>
			<VStack spacing={4}>
				{taxonomies.map((taxonomy) => {
					const termIds = taxQuery?.[taxonomy.slug] || []
					const handleChange = (newTermIds: number[]) =>
						onChange({
							taxQuery: {
								...taxQuery,
								[taxonomy.slug]: newTermIds
							}
						})

					return <TaxonomyItem key={taxonomy.slug} taxonomy={taxonomy} termIds={termIds} onChange={handleChange} />
				})}
			</VStack>
		</ToolsPanelItem>
	)
}

/**
 * Renders a `FormTokenField` for a given taxonomy.
 *
 * @param {Object}   props          The props for the component.
 * @param {Object}   props.taxonomy The taxonomy object.
 * @param {number[]} props.termIds  An array with the block's term ids for the given taxonomy.
 * @param {Function} props.onChange Callback `onChange` function.
 * @return {JSX.Element} The rendered component.
 */
type TaxonomyItemProps = {
	onChange: (termIds: number[]) => void
	taxonomy: QueryTaxonomy
	termIds: number[]
}

function TaxonomyItem({ onChange, taxonomy, termIds }: TaxonomyItemProps) {
	const [search, setSearch] = useState('')
	const [value, setValue] = useState<TermToken[]>(EMPTY_TOKENS)
	const [suggestions, setSuggestions] = useState<string[]>(EMPTY_SUGGESTIONS)
	const debouncedSearch = useDebounce(setSearch, 250)
	const { searchHasResolved, searchResults } = useSelect(
		(select) => {
			if (!search) {
				return { searchResults: EMPTY_TERMS, searchHasResolved: true }
			}
			const { getEntityRecords, hasFinishedResolution } = select(coreStore)
			const searchQuery = {
				...BASE_QUERY,
				search,
				orderby: 'name',
				exclude: termIds,
				per_page: 20
			}
			return {
				searchResults: getEntityRecords('taxonomy', taxonomy.slug, searchQuery) as TermEntity[] | null,
				searchHasResolved: hasFinishedResolution('getEntityRecords', ['taxonomy', taxonomy.slug, searchQuery]) as boolean
			}
		},
		[search, taxonomy.slug, termIds]
	)
	// `existingTerms` are the ones fetched from the API and their type is `{ id: number; name: string }`.
	// They are used to extract the terms' names to populate the `FormTokenField` properly
	// and to sanitize the provided `termIds`, by setting only the ones that exist.
	const existingTerms = useSelect(
		(select) => {
			if (!termIds?.length) {
				return EMPTY_TERMS
			}
			const { getEntityRecords } = select(coreStore)
			return getEntityRecords('taxonomy', taxonomy.slug, {
				...BASE_QUERY,
				include: termIds,
				per_page: termIds.length
			}) as TermEntity[] | null
		},
		[taxonomy.slug, termIds]
	)
	// Update the `value` state only after the selectors are resolved
	// to avoid emptying the input when we're changing terms.
	useEffect(() => {
		if (!termIds?.length) {
			setValue(EMPTY_TOKENS)
		}
		if (!existingTerms?.length) {
			return
		}
		// Returns only the existing entity ids. This prevents the component
		// from crashing in the editor, when non existing ids are provided.
		const sanitizedValue = termIds.reduce<TermToken[]>((accumulator, id) => {
			const entity = existingTerms.find((term) => term.id === id)
			if (entity) {
				accumulator.push({
					id,
					value: entity.name
				})
			}
			return accumulator
		}, [])
		setValue(sanitizedValue)
	}, [termIds, existingTerms])
	// Update suggestions only when the query has resolved.
	useEffect(() => {
		if (!searchHasResolved) {
			return
		}
		setSuggestions((searchResults ?? EMPTY_TERMS).map((result) => result.name))
	}, [searchResults, searchHasResolved])
	const onTermsChange = (newTermValues: TokenValue[]) => {
		const newTermIds = new Set<number>()
		for (const termValue of newTermValues) {
			const termId = getTermIdByTermValue(searchResults, termValue)
			if (termId) {
				newTermIds.add(termId)
			}
		}
		setSuggestions(EMPTY_SUGGESTIONS)
		onChange(Array.from(newTermIds))
	}
	return (
		<div className="block-library-query-inspector__taxonomy-control">
			<FormTokenField
				__next40pxDefaultSize
				__nextHasNoMarginBottom
				__experimentalShowHowTo={false}
				displayTransform={decodeEntities}
				label={taxonomy.name}
				suggestions={suggestions}
				value={value}
				onChange={onTermsChange}
				onInputChange={debouncedSearch}
			/>
		</div>
	)
}
