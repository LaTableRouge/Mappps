// Mirrors the layer shape built in includes/tile-layers.php
export type TileLayer = {
	id: string
	label: string
	url: string
	attribution: string
	maxZoom: number
}

// `window.mapppsTileLayers`, injected by `add_layers_to_block_scripts()` (includes/tile-layers.php)
export type TileLayersData = {
	layers: TileLayer[]
	removedUrls: string[]
	settingsUrl: string
}
