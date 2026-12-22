import type { GlobalStateEvent, QueriedPost, QueriedPostsEventDetail } from './blocks'
import type { SelectedPost } from './map'
import type { TileLayer, TileLayersData } from './tile-layer'

// `window.mappps_admin_args`, injected by `enqueue_assets()` (includes/enqueue-assets.php)
export type MapppsAdminArgs = {
	is_admin_page: boolean
	supports_custom_fields: boolean
	plugin_version: string
	admin_page: 'overview' | 'map-layers'
	map_layers_url: string
	default_tile_layers: TileLayer[]
}

// Minimal subset of the `wp.media` API used by the media selector
export type WpMediaAttachment = {
	id?: number
	url?: string
	source_url?: string
	alt_text?: string
	media_details?: {
		width?: number
		height?: number
	}
}

export type WpMediaFrame = {
	on: (event: 'select', callback: () => void) => void
	open: () => void
	state: () => {
		get: (key: 'selection') => {
			first: () => { toJSON: () => WpMediaAttachment }
		}
	}
}

export type WpMediaFrameOptions = {
	title: string
	button: { text: string }
	multiple: boolean
	library: { type: string }
}

declare global {
	interface DocumentEventMap {
		// Dispatched by mppps/mappps-blocks once its posts are queried
		'mppps-queried-posts': CustomEvent<QueriedPostsEventDetail>
		// Shared states read by the frontend view scripts (`false` until the map has filtered posts)
		'mppps-posts': GlobalStateEvent<'posts', QueriedPost[] | false>
		'mppps-selectedPost': GlobalStateEvent<'selectedPost', SelectedPost>
		'mppps-filtersOpen': GlobalStateEvent<'filtersOpen', boolean>
		'mppps-mobileIsMapDisplayed': GlobalStateEvent<'mobileIsMapDisplayed', boolean>
	}

	interface Window {
		mappps_admin_args?: MapppsAdminArgs
		mapppsTileLayers?: Partial<TileLayersData>
	}

	// Localized for the block view scripts by includes/blocks/blocks-register.php
	const fw_data: {
		url: string
		rest_url: string
	}

	const wp: {
		media: (options: WpMediaFrameOptions) => WpMediaFrame
	}
}
