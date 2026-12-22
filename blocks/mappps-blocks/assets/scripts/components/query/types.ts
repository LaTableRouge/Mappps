import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { MapPost } from '../../../../../../src/types/map'
import type { MapppsBlocksAttributes, MapppsQuery } from '../../types'

// Props shared by the Controls, Wizard and ControlQuery components
export type QueryControlsProps = {
	attributes: MapppsBlocksAttributes
	isConfirmed: boolean
	isWizard?: boolean
	setAttributes: SetAttributes<MapppsBlocksAttributes>
	setIsConfirmed: (isConfirmed: boolean) => void
	setQueriedPosts: (posts: MapPost[]) => void
}

export type QueryUpdate = Partial<MapppsQuery>

export type SetQuery = (query: QueryUpdate) => void

export type SelectOption = {
	label: string
	value: string
}

// Subset of the REST post type entity used by the query controls
export type QueryPostType = {
	slug: string
	rest_base: string
	rest_namespace: string
	taxonomies: string[]
	viewable?: boolean
	labels: { singular_name: string }
	supports?: Record<string, unknown>
}

// Subset of the REST taxonomy entity used by the query controls
export type QueryTaxonomy = {
	slug: string
	name: string
	rest_base: string
	visibility?: { publicly_queryable?: boolean }
}

export type QueryTerm = {
	id: number
	name: string
	link: string
}

// Terms keyed by taxonomy slug
export type QueryTerms = Record<string, QueryTerm[]>

// `FormTokenField` values: plain strings, or token objects kept from the current value
export type TokenValue = string | { id?: number | string; value: string }
