import { LayersControl, TileLayer } from 'react-leaflet'

import type { TileLayer as TileLayerData } from '../../types/tile-layer'
import { getTileLayersData, resolveTileLayer } from './functions'

// Send the site origin to tile servers even if the site uses `Referrer-Policy: no-referrer` (OSM blocks requests without Referer)
const REFERRER_POLICY = 'strict-origin-when-cross-origin'

type TileProps = {
	layer: TileLayerData
}

type TileLayersProps = {
	inEditor?: boolean
	selectedMapTiles?: string
}

function Tile({ layer }: TileProps) {
	return <TileLayer attribution={layer.attribution} className="mapTiles" maxZoom={layer.maxZoom} referrerPolicy={REFERRER_POLICY} url={layer.url} />
}

export default function TileLayers({ inEditor = false, selectedMapTiles }: TileLayersProps) {
	const { layers, removedUrls } = getTileLayersData()
	const selectedLayer = resolveTileLayer(selectedMapTiles, layers, removedUrls)

	if (!selectedLayer) {
		return null
	}

	if (!inEditor) {
		return <Tile layer={selectedLayer} />
	}

	// Keep the selected layer in the list even if it is an unknown legacy URL
	const editorLayers = layers.some(({ id }) => id === selectedLayer.id) ? layers : [...layers, selectedLayer]

	return (
		<LayersControl position="topright">
			{editorLayers.map((layer) => (
				<LayersControl.Overlay key={layer.id} checked={layer.id === selectedLayer.id} name={layer.label}>
					<Tile layer={layer} />
				</LayersControl.Overlay>
			))}
		</LayersControl>
	)
}
