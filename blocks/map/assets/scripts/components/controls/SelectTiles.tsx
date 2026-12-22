import { SelectControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import { getTileLayersData, resolveTileLayer } from '../../../../../../src/helpers/scripts/functions'
import type { SetAttributes } from '../../../../../../src/types/blocks'
import type { MapAttributes } from '../../types'

type SelectTilesProps = {
	defaultValue: string
	setAttributes: SetAttributes<MapAttributes>
}

export default function SelectTiles({ defaultValue, setAttributes }: SelectTilesProps) {
	const { layers, removedUrls, settingsUrl } = getTileLayersData()
	const selectedLayer = resolveTileLayer(defaultValue, layers, removedUrls)
	const options = layers.map(({ id, label }) => ({ label, value: id }))

	// Unknown legacy URL: keep it selectable so the current map is not silently changed
	if (selectedLayer && !layers.some(({ id }) => id === selectedLayer.id)) {
		options.push({ label: __('Custom URL (legacy)', 'mappps'), value: selectedLayer.id })
	}

	const help = settingsUrl ? (
		<a href={settingsUrl} rel="noopener noreferrer" target="_blank">
			{__('Manage map layers', 'mappps')}
		</a>
	) : null

	return (
		<SelectControl
			__next40pxDefaultSize
			__nextHasNoMarginBottom
			help={help}
			label={__('Map tiles', 'mappps')}
			options={options}
			value={selectedLayer ? selectedLayer.id : ''}
			onChange={(value) => setAttributes({ selectedMapTiles: value })}
		/>
	)
}
