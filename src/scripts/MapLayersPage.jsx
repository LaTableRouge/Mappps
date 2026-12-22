import SettingsLayout from './components/settings-layout'
import TileLayersSettings from './components/tile-layers-settings'

export default function MapLayersPage() {
	const args = window.mappps_admin_args || {}

	return (
		<SettingsLayout>
			<main className="settings-page__layers">
				<TileLayersSettings defaultLayers={args.default_tile_layers || []} />
			</main>
		</SettingsLayout>
	)
}
