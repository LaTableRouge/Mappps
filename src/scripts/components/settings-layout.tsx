import { createInterpolateElement } from '@wordpress/element'
import { __ } from '@wordpress/i18n'
import type { ReactNode } from 'react'

import type { MapppsAdminArgs } from '../../types/global'

type SettingsLayoutProps = {
	children: ReactNode
}

export default function SettingsLayout({ children }: SettingsLayoutProps) {
	const args: Partial<MapppsAdminArgs> = window.mappps_admin_args || {}
	const pluginVersion = args.plugin_version || ''
	const mapLayersUrl = args.admin_page === 'map-layers' ? '' : args.map_layers_url || ''

	return (
		<>
			<header className="settings-page__header">
				<div className="header__title">
					<h1>{__('Mappps', 'mappps')}</h1>
					{pluginVersion && (
						<p className="title__plugin-version">
							{__('Version', 'mappps')} {pluginVersion} -{' '}
							<a
								aria-label={__('View Mappps changelog on WordPress.org (opens in a new tab)', 'mappps')}
								href="https://wordpress.org/plugins/mappps/#developers"
								rel="noopener noreferrer"
								target="_blank"
							>
								{__("What's new ?", 'mappps')}
							</a>
						</p>
					)}
				</div>
				<div className="header__navigation">
					{mapLayersUrl && <a href={mapLayersUrl}>{__('Map layers', 'mappps')}</a>}
					<a
						aria-label={__('Read the Mappps documentation (opens in a new tab)', 'mappps')}
						href="https://github.com/LaTableRouge/Mappps"
						rel="noopener noreferrer"
						target="_blank"
					>
						{__('Documentation', 'mappps')}
					</a>
					<a
						aria-label={__('Leave a review for Mappps on WordPress.org (opens in a new tab)', 'mappps')}
						href="https://wordpress.org/plugins/mappps/#reviews"
						rel="noopener noreferrer"
						target="_blank"
					>
						{__('Leave a review', 'mappps')}
					</a>
				</div>
			</header>

			{children}

			<footer className="settings-page__footer">
				<div className="footer__title">
					<p>
						{createInterpolateElement(
							/* translators: <pizza /> is replaced by a pizza emoji. */
							__('Made with <pizza /> by LaTableRouge', 'mappps'),
							{ pizza: <span aria-hidden="true">🍕</span> }
						)}
					</p>
				</div>
				<div className="footer__navigation">
					<a aria-label={__('Visit the developer website', 'mappps')} href="https://mlnop.fr/" rel="noopener noreferrer" target="_blank">
						{__('My website', 'mappps')}
					</a>
					<a aria-label={__('Review the code on Github', 'mappps')} href="https://github.com/LaTableRouge/Mappps" rel="noopener noreferrer" target="_blank">
						{__('Code repository', 'mappps')}
					</a>
				</div>
			</footer>
		</>
	)
}
