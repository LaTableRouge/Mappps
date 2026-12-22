// Must match the event listened to by blocks/map/assets/scripts/components/map/ElevationHover.jsx
const HOVER_EVENT = 'mppps-elevationHover'

const parseJson = (value, fallback) => {
	try {
		return JSON.parse(value || '') ?? fallback
	} catch {
		return fallback
	}
}

const formatSample = ([distance, elevation]) => {
	const locale = document.documentElement.lang || undefined
	const km = (distance / 1000).toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 })
	const m = Math.round(elevation).toLocaleString(locale)

	return `${km} km · ${m} m`
}

const dispatchHover = (blockId, elevationHover) => {
	document.dispatchEvent(new CustomEvent(HOVER_EVENT, { detail: { id: blockId, elevationHover } }))
}

/**
 * Wire the hover of an elevation chart: cursor, tooltip and position event for the map dot.
 */
const initElevationProfile = (profile) => {
	const samples = parseJson(profile.dataset.samples, [])
	const chart = profile.querySelector('.elevation-profile__chart')
	const cursor = profile.querySelector('.elevation-profile__cursor')
	const tooltip = profile.querySelector('.elevation-profile__tooltip')
	const mapppsBlock = profile.closest('.wp-block-mppps-mappps-blocks')
	const blockId = parseJson(mapppsBlock?.dataset.attributes, {}).blockId

	if (!Array.isArray(samples) || samples.length < 2 || !chart || !cursor || !tooltip) return

	const total = samples[samples.length - 1][0]
	const width = chart.viewBox.baseVal.width

	chart.addEventListener('pointermove', (e) => {
		const rect = chart.getBoundingClientRect()
		const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1)
		// Samples are evenly spaced by distance (see get_elevation_samples())
		const sample = samples[Math.round(ratio * (samples.length - 1))]
		const x = (sample[0] / total) * width

		cursor.setAttribute('x1', x)
		cursor.setAttribute('x2', x)
		profile.dataset.hover = 'true'
		tooltip.textContent = formatSample(sample)

		if (blockId) dispatchHover(blockId, { lat: sample[2], lng: sample[3] })
	})

	chart.addEventListener('pointerleave', () => {
		profile.dataset.hover = 'false'
		tooltip.textContent = ''

		if (blockId) dispatchHover(blockId, {})
	})
}

window.addEventListener('DOMContentLoaded', () => {
	document.querySelectorAll('.elevation-profile').forEach(initElevationProfile)
})
