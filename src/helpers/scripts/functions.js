export const formatUnitlessValue = (value, unit = 'px') => {
	if (!`${value}`.includes(unit)) {
		value = `${value}${unit}`
	}

	return value
}

export const sluggify = (e) => {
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

export const getConfigFromAttributes = (attributes) => {
	return Object.fromEntries(Object.entries(attributes).filter(([key]) => key !== 'blockId'))
}

export const delay = (n) => {
	n = n || 2000
	return new Promise((resolve) => {
		setTimeout(() => {
			resolve()
		}, n)
	})
}

export const sortStickyPosts = (posts) => {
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

export const isColorLight = (hexColor = '', threshold = 128) => {
	hexColor = hexColor.substring(1) // strip #
	const rgb = parseInt(hexColor, 16) // convert rrggbb to decimal
	const r = (rgb >> 16) & 0xff // extract red
	const g = (rgb >> 8) & 0xff // extract green
	const b = (rgb >> 0) & 0xff // extract blue

	const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b // per ITU-R BT.709

	return luma < threshold ? 'dark' : 'light'
}

export const sortObject = (object) =>
	Object.keys(object)
		.sort()
		.reduce((obj, key) => {
			obj[key] = object[key]
			return obj
		}, {})

/**
 * Tile layers registry injected by PHP (includes/tile-layers.php).
 */
export const getTileLayersData = () => {
	const data = window.mapppsTileLayers || {}

	return {
		layers: Array.isArray(data.layers) ? data.layers : [],
		removedUrls: Array.isArray(data.removedUrls) ? data.removedUrls : [],
		settingsUrl: data.settingsUrl || ''
	}
}

const stripQueryString = (url = '') => url.split('?')[0]

/**
 * Resolve the selected tile layer from the `selectedMapTiles` attribute,
 * which holds a layer id (current) or a tile URL (saved by previous versions).
 * Removed or deleted layers (`removedUrls`) fall back to the first available layer.
 */
export const resolveTileLayer = (selectedMapTiles = '', layers = [], removedUrls = []) => {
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
