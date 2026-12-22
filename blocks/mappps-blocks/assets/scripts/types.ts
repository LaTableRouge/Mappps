import type { FiltersTerms } from '../../../../src/types/blocks'

// Query Loop-like settings, see components/query/ControlQuery.tsx
export type MapppsQuery = {
	author: string
	exclude?: number[]
	format: string[]
	inherit: boolean
	offset: number
	order: string
	orderBy: string
	pages: number
	parents: number[]
	perPage: number
	postType: string
	search: string
	sticky: string
	// Term ids keyed by taxonomy slug
	taxQuery: Record<string, number[]> | null | undefined
	[extraArg: string]: unknown
}

// Attributes copied from the mppps/sidebar and mppps/post-details child blocks
export type SharedAttributes = {
	selectedSidebarSize?: string
	selectedDetailsSize?: string
	[attribute: string]: unknown
}

// Mirrors the `attributes` declared in block.json
export type MapppsBlocksAttributes = {
	query: MapppsQuery
	blockId: string
	postType: string
	postTypeRestBase: string
	postTypeRestNamespace: string
	filtersTerms: FiltersTerms
	selectedPosts: number[]
	selectedPrimaryColor: string
	selectedSecondaryColor: string
	sharedAttributes: SharedAttributes
	stickyParams: string
	orderParams: string
	orderByParams: string
}
