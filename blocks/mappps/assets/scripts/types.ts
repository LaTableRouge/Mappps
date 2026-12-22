import type { SetAttributes } from '../../../../src/types/blocks'
import type { EmptyObject, MapPost } from '../../../../src/types/map'

// Taxonomy summary stored in the `taxonomies` attribute (see utils/GetTaxonomies.ts)
export type LegacyTaxonomy = {
	slug: string
	name: string
	rest_base: string
}

export type LegacyCategory = {
	id: number
	name: string
	link: string
	checked?: boolean
}

// Categories keyed by taxonomy slug (`categories` attribute)
export type LegacyCategories = Record<string, LegacyCategory[]>

export type LegacyFilterTaxonomy = {
	name: string
	slug: string
	checked?: boolean
	categories: LegacyCategory[]
}

// Filters keyed by taxonomy REST base (see utils/CreateFilters.ts)
export type LegacyFilters = Record<string, LegacyFilterTaxonomy>

export type LegacyPostTerms = {
	taxonomyName: string
	categories: Pick<LegacyCategory, 'name' | 'link'>[]
}[]

// REST post as rendered by the sidebar and popups
export type LegacyPost = MapPost & {
	link?: string
	date?: string
	title?: { rendered: string; raw?: string }
	excerpt?: { rendered: string }
	_embedded?: {
		'wp:featuredmedia'?: {
			source_url?: string
			alt_text?: string
			media_details?: { sizes?: Record<string, { source_url: string }> }
		}[]
	}
}

// Tile layers saved by previous versions (now resolved through `selectedMapTiles`)
type LegacyMapTile = {
	label: string
	value: string
	maxZoom: number
}

// Mirrors the `attributes` declared in block.json
export type MapppsAttributes = {
	blockId: string
	postType: string
	postTypeRestBase: string
	postTypeRestNamespace: string
	siteURL: string
	taxonomies: LegacyTaxonomy[]
	selectedTaxonomies: string[]
	categories: LegacyCategories
	selectedCategories: string[]
	// Post ids as strings (SelectControl values)
	selectedPosts: string[]
	mapTiles: LegacyMapTile[]
	selectedMapTiles: string
	selectedMarkerColor: string
	selectedActiveMarkerColor: string
	selectedClusterColor: string
	selectedSearchColor: string
	selectedGeolocationColor: string
	selectedPrimaryColor: string
	selectedSecondaryColor: string
	isClustered: boolean
	isGeolocated: boolean
	putStickyFirst: boolean
	selectedDisplayType: string
	displayFilters: boolean
	displaySearch: boolean
	limitedSearch: boolean
	selectedMarkerSize: string
	selectedMarkerClusterSize: string
	selectedMaxZoom: number
	selectedMaxMarkerZoom: number
	haveShadow: boolean
	canZoomToMarker: boolean
	selectedSidebarSize: string
	selectedPopupsSize: string
	selectedFiltersSize: string
	selectedBoundsPadding: number
}

export type MapppsSetAttributes = SetAttributes<MapppsAttributes>

export type PostTypesResult = {
	types: { slug: string; name: string; rest_base?: string; rest_namespace?: string }[] | null
	resolved: boolean
}

export type SelectedLegacyPost = LegacyPost | EmptyObject
