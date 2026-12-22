import { PanelColorSettings } from '@wordpress/block-editor'
import { __ } from '@wordpress/i18n'

import type { MapppsSetAttributes } from '../../types'

type ColorSetting = {
	value?: string
	label: string
	onChange: (value?: string) => void
}

type ColorMapProps = {
	defaultValues: {
		marker: string
		markerActive: string
		cluster: string
		search: string
		geolocation: string
		primary: string
		secondary: string
	}
	hasSearchColor: boolean
	isClustered: boolean
	isGeolocated: boolean
	setAttributes: MapppsSetAttributes
}

const isColorSetting = (setting: ColorSetting | false): setting is ColorSetting => Boolean(setting)

export default function ColorMap({ defaultValues, hasSearchColor, isClustered, isGeolocated, setAttributes }: ColorMapProps) {
	const colorSettings: (ColorSetting | false)[] = [
		{
			value: defaultValues.primary,
			label: __('Primary', 'mappps'),
			onChange: (value) => {
				setAttributes({ selectedPrimaryColor: value })
			}
		},
		{
			value: defaultValues.secondary,
			label: __('Secondary', 'mappps'),
			onChange: (value) => {
				setAttributes({ selectedSecondaryColor: value })
			}
		},
		{
			value: defaultValues.marker,
			label: __('Map marker', 'mappps'),
			onChange: (value) => {
				setAttributes({ selectedMarkerColor: value })
			}
		},
		{
			value: defaultValues.markerActive,
			label: __('Map selected marker', 'mappps'),
			onChange: (value) => {
				setAttributes({ selectedActiveMarkerColor: value })
			}
		},
		isClustered && {
			value: defaultValues.cluster,
			label: __('Map marker cluster', 'mappps'),
			onChange: (value) => {
				setAttributes({ selectedClusterColor: value })
			}
		},
		hasSearchColor && {
			value: defaultValues.search,
			label: __('Map search marker', 'mappps'),
			onChange: (value) => {
				setAttributes({ selectedSearchColor: value })
			}
		},
		isGeolocated && {
			value: defaultValues.geolocation,
			label: __('Map geolocation marker', 'mappps'),
			onChange: (value) => {
				setAttributes({ selectedGeolocationColor: value })
			}
		}
	]

	return <PanelColorSettings colorSettings={colorSettings.filter(isColorSetting)} title={__('Colors', 'mappps')} />
}
