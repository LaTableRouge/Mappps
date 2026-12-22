import type { MapPost, RawMapPost } from '../../types/map'
import type { TileLayer, TileLayersData } from '../../types/tile-layer'

export const formatUnitlessValue = (value: string | number, unit = 'px'): string => {
	const stringValue = `${value}`

	return stringValue.includes(unit) ? stringValue : `${stringValue}${unit}`
}

export const sluggify = (e?: string | null): string | undefined => {
	if (e) {
		return e
			.normalize('NFD') // split an accented letter in the base letter and the acent
			.replace(/[\u0300-\u036f]/g, '') // remove all previously split accents
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9 ]/g, '') // remove all chars not letters, numbers and spaces (to be replaced)
			.replace(/\s+/g, '-') // separator
	}
}

export const getConfigFromAttributes = <T extends Record<string, unknown>>(attributes: T): Omit<T, 'blockId'> => {
	return Object.fromEntries(Object.entries(attributes).filter(([key]) => key !== 'blockId')) as Omit<T, 'blockId'>
}

export const delay = (n?: number): Promise<void> => {
	const duration = n || 2000
	return new Promise((resolve) => {
		setTimeout(() => {
			resolve()
		}, duration)
	})
}

export const sortStickyPosts = <T extends { sticky?: boolean }>(posts: T[]): T[] => {
	return posts.sort((a, b) => {
		if (a.sticky) {
			return -1
		}
		if (b.sticky) {
			return 1
		}
		return 0
	})
}

export const isColorLight = (hexColor = '', threshold = 128): 'dark' | 'light' => {
	const rgb = parseInt(hexColor.substring(1), 16) // strip # and convert rrggbb to decimal
	const r = (rgb >> 16) & 0xff // extract red
	const g = (rgb >> 8) & 0xff // extract green
	const b = (rgb >> 0) & 0xff // extract blue

	const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b // per ITU-R BT.709

	return luma < threshold ? 'dark' : 'light'
}

export const sortObject = <T extends Record<string, unknown>>(object: T): T =>
	Object.keys(object)
		.sort()
		.reduce<Record<string, unknown>>((obj, key) => {
			obj[key] = object[key]
			return obj
		}, {}) as T

/**
 * Tile layers registry injected by PHP (includes/tile-layers.php).
 */
export const getTileLayersData = (): TileLayersData => {
	const data = window.mapppsTileLayers || {}

	return {
		layers: Array.isArray(data.layers) ? data.layers : [],
		removedUrls: Array.isArray(data.removedUrls) ? data.removedUrls : [],
		settingsUrl: data.settingsUrl || ''
	}
}

const stripQueryString = (url = ''): string => url.split('?')[0]

/**
 * Resolve the selected tile layer from the `selectedMapTiles` attribute,
 * which holds a layer id (current) or a tile URL (saved by previous versions).
 * Removed or deleted layers (`removedUrls`) fall back to the first available layer.
 */
export const resolveTileLayer = (selectedMapTiles = '', layers: TileLayer[] = [], removedUrls: string[] = []): TileLayer | null => {
	const layerById = layers.find(({ id }) => id === selectedMapTiles)
	if (layerById) {
		return layerById
	}

	if (removedUrls.includes(selectedMapTiles)) {
		return layers[0] || null
	}

	// Legacy values are tile URLs: compare without the query string, so an edited layer (e.g. `?api_key=…` added) still matches
	const layerByUrl = layers.find(({ url }) => stripQueryString(url) === stripQueryString(selectedMapTiles))
	if (layerByUrl) {
		return layerByUrl
	}

	// Unknown legacy URL: keep rendering it as before
	if (selectedMapTiles.includes('{z}')) {
		return {
			id: selectedMapTiles,
			label: selectedMapTiles,
			url: selectedMapTiles,
			attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
			maxZoom: 18
		}
	}

	return layers[0] || null
}

/**
 * NumberControl returns strings: convert them before storing them in `number` attributes,
 * otherwise WordPress drops the value on parse. `undefined` restores the attribute default.
 */
export const toNumberAttribute = (value?: string | number): number | undefined => {
	if (value === undefined || value === '') {
		return undefined
	}

	const number = Number(value)

	return Number.isNaN(number) ? undefined : number
}

// Puts the mappps_lat/mappps_lng meta and the ACF/SCF fields into `meta.lat`, `meta.lng` and `meta.mappps_marker`
export const normalizeMapPost = (record: RawMapPost): MapPost => {
	const meta = { ...record.meta }

	// Use mappps_lat/mappps_lng meta fields if lat/lng are not available
	if ((!meta.lat || !meta.lng) && meta.mappps_lat && meta.mappps_lng) {
		meta.lat = Number(meta.mappps_lat)
		meta.lng = Number(meta.mappps_lng)
	}

	// ACF/SCF fields take precedence
	if (record.acf?.mappps_lat && record.acf?.mappps_lng) {
		meta.lat = Number(record.acf.mappps_lat)
		meta.lng = Number(record.acf.mappps_lng)
	}

	if (record.acf?.mappps_marker) {
		meta.mappps_marker = record.acf.mappps_marker
	}

	return { ...record, meta } as MapPost
}

export const hasCoordinates = (post: MapPost): boolean => !!post.meta.lat && !!post.meta.lng

// GET a REST collection; errors are logged and resolve to an empty list so callers can stop their loader
export const fetchRecords = async <T>(url: string): Promise<T[]> => {
	try {
		const response = await fetch(url)
		if (!response.ok) {
			throw new Error(`HTTP ${response.status}`)
		}

		const data: unknown = await response.json()
		return Array.isArray(data) ? (data as T[]) : []
	} catch (error) {
		console.error('[Mappps] Failed to fetch the map records', url, error)
		return []
	}
}
