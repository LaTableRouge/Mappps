import { PanelColorSettings } from '@wordpress/block-editor'

import type { ColorSetting } from '../../types'

type ColorMapProps = {
	settings: ColorSetting[]
}

export default function ColorMap({ settings }: ColorMapProps) {
	return <PanelColorSettings className="mappps-control-markers-color" colorSettings={settings} />
}
