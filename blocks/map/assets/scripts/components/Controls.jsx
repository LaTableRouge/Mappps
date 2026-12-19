import { InspectorControls } from '@wordpress/block-editor'
import { PanelBody } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import { getTileLayersData, resolveTileLayer } from '../../../../../src/helpers/scripts/functions'
import InputBoundsPadding from './controls/NumberBoundsPadding'
import InputMaxMarkerZoom from './controls/NumberMaxMarkerZoom'
import InputMaxZoom from './controls/NumberMaxZoom'
import SelectTiles from './controls/SelectTiles'
import ToggleGeolocation from './controls/ToggleGeolocation'
import ToggleMarkerZoom from './controls/ToggleMarkerZoom'

export default function Controls({ attributes, setAttributes }) {
	const { canZoomToMarker, isGeolocated, selectedBoundsPadding, selectedMapTiles, selectedMaxMarkerZoom, selectedMaxZoom } = attributes

	const { layers, removedUrls } = getTileLayersData()
	const tilesMaxZoom = resolveTileLayer(selectedMapTiles, layers, removedUrls)?.maxZoom ?? 18

	return (
		<InspectorControls>
			<PanelBody title={__('Render settings', 'mappps')}>
				<SelectTiles defaultValue={selectedMapTiles} setAttributes={setAttributes} />
				<ToggleMarkerZoom defaultValue={canZoomToMarker} setAttributes={setAttributes} />
				<ToggleGeolocation defaultValue={isGeolocated} setAttributes={setAttributes} />
				<InputMaxZoom defaultValue={selectedMaxZoom} max={tilesMaxZoom} setAttributes={setAttributes} />
				<InputMaxMarkerZoom defaultValue={selectedMaxMarkerZoom} max={selectedMaxZoom} setAttributes={setAttributes} />
				<InputBoundsPadding defaultValue={selectedBoundsPadding} max={selectedMaxZoom} setAttributes={setAttributes} />
			</PanelBody>
		</InspectorControls>
	)
}
