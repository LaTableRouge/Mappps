import type { BlockEditProps } from '@wordpress/blocks'

// A REST term, as stored in the `filtersTerms` attribute of mppps/mappps-blocks
export type FilterTerm = {
	id: number
	name: string
	slug?: string
	checked?: boolean
}

export type FilterTaxonomy = {
	name: string
	slug?: string
	checked?: boolean
	terms: FilterTerm[]
}

// Keyed by taxonomy REST base (e.g. `categories`, `tags`)
export type FiltersTerms = Record<string, FilterTaxonomy>

// A REST post queried by mppps/mappps-blocks; taxonomy REST bases hold term ids
export type QueriedPost = {
	id: number
	type: string
	slug: string
	sticky?: boolean
	[taxonomy: string]: unknown
}

export type QueriedPostsEventDetail = {
	id: string
	posts: QueriedPost[]
}

// Picture picked in the media library, stored as an attribute (`{}` when empty)
export type MediaPicture = {
	id?: number
	width?: number
	height?: number
	url?: string
	alt?: string
}

// Context provided by mppps/mappps-blocks (see its block.json `providesContext`)
export type MapppsBlockContext = {
	'mppps/blockId'?: string
	'mppps/filtersTerms'?: FiltersTerms
	'mppps/postIDs'?: number[]
	'mppps/postType'?: string
	'mppps/stickyParams'?: string
	'mppps/orderParams'?: string
	'mppps/orderByParams'?: string
}

export type MapppsEditProps<Attributes extends Record<string, unknown>> = Omit<BlockEditProps<Attributes>, 'context'> & {
	context: MapppsBlockContext
}

export type SetAttributes<Attributes extends Record<string, unknown>> = BlockEditProps<Attributes>['setAttributes']

// `mppps-${stateName}` events dispatched by useGlobalState (src/helpers/scripts/use-global-state.ts)
export type GlobalStateEvent<K extends string, V> = CustomEvent<{ id: string } & Record<K, V>>
