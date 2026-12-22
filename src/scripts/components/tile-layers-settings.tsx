import apiFetch from '@wordpress/api-fetch'
import { __experimentalNumberControl as NumberControl, Button, Notice, Spinner, TextControl } from '@wordpress/components'
import { useEffect, useState } from '@wordpress/element'
import { __, sprintf } from '@wordpress/i18n'

import { sluggify } from '../../helpers/scripts/functions'
import type { TileLayer } from '../../types/tile-layer'

// Form state: `maxZoom` holds the raw NumberControl value until `toLayer()` normalizes it
type Draft = Omit<TileLayer, 'maxZoom'> & {
	maxZoom?: number | string
}

type Row = {
	layer: TileLayer
	isDefault: boolean
	isCustomized: boolean
	isDeleted: boolean
}

type NoticeState = {
	status: 'success' | 'error'
	message: string
}

type SettingsResponse = Partial<Record<typeof OPTION_NAME, unknown> & Record<typeof HIDDEN_OPTION_NAME, unknown>>

type TileLayersSettingsProps = {
	defaultLayers?: TileLayer[]
}

const OPTION_NAME = 'mappps_tile_layers'
const HIDDEN_OPTION_NAME = 'mappps_hidden_tile_layers'
const SETTINGS_PATH = '/wp/v2/settings'
const CUSTOM_ID_PREFIX = 'custom-'
const MAX_ZOOM_LIMIT = 22
const EMPTY_DRAFT: Draft = { id: '', label: '', url: '', attribution: '', maxZoom: 18 }

// Mirrors `is_valid_tile_url()` in includes/tile-layers.php
const getUrlErrors = (url: string): string[] => {
	const errors: string[] = []
	if (!/^https?:\/\/[^\s"'<>`]+$/i.test(url)) {
		errors.push(__('The URL must start with http:// or https:// and contain no spaces or quotes.', 'mappps'))
	}
	const missingTokens = ['{z}', '{x}', '{y}'].filter((token) => !url.includes(token))
	if (missingTokens.length) {
		/* translators: %s: missing placeholders, e.g. "{z}, {x}" */
		errors.push(sprintf(__('The URL must contain %s.', 'mappps'), missingTokens.join(', ')))
	}
	return errors
}

const getDraftErrors = (draft: Draft): string[] => {
	const errors: string[] = []
	if (!draft.label.trim()) {
		errors.push(__('The label is required.', 'mappps'))
	}
	return [...errors, ...getUrlErrors(draft.url.trim())]
}

const getUniqueId = (label: string, ids: string[]): string => {
	const baseId = `${CUSTOM_ID_PREFIX}${sluggify(label) || 'layer'}`
	let id = baseId
	let suffix = 2
	while (ids.includes(id)) {
		id = `${baseId}-${suffix++}`
	}
	return id
}

// Single low-zoom tile, enough to check that the URL (and its API key) works
const getPreviewUrl = (url: string): string => url.replace('{s}', 'a').replace('{r}', '').replace('{z}', '2').replace('{x}', '2').replace('{y}', '1')

const toLayer = (draft: Draft): TileLayer => ({
	id: draft.id,
	label: draft.label.trim(),
	url: draft.url.trim(),
	attribution: draft.attribution.trim(),
	maxZoom: Math.min(MAX_ZOOM_LIMIT, Math.max(0, parseInt(`${draft.maxZoom}`, 10) || 0))
})

// REST settings values are untrusted: keep arrays only
const toArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : [])

const getErrorMessage = (error: unknown, fallback: string): string =>
	typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string' && error.message ? error.message : fallback

export default function TileLayersSettings({ defaultLayers = [] }: TileLayersSettingsProps) {
	// Saved layers: overrides of built-in layers (same id) + custom layers (`custom-*` ids)
	const [savedLayers, setSavedLayers] = useState<TileLayer[]>([])
	// Deleted built-in layers (ids)
	const [hiddenIds, setHiddenIds] = useState<string[]>([])
	const [isLoading, setIsLoading] = useState(true)
	const [isSaving, setIsSaving] = useState(false)
	const [isDirty, setIsDirty] = useState(false)
	const [notice, setNotice] = useState<NoticeState | null>(null)
	const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT)
	const [isEditing, setIsEditing] = useState(false)
	const [previewFailed, setPreviewFailed] = useState(false)

	const defaultIds = defaultLayers.map(({ id }) => id)
	const customLayers = savedLayers.filter(({ id }) => !defaultIds.includes(id))
	// One list: built-in layers (with their saved edits, deleted ones restorable) followed by the added ones
	const rows: Row[] = [
		...defaultLayers.map((defaultLayer) => {
			const override = savedLayers.find(({ id }) => id === defaultLayer.id)
			return {
				layer: override ? { ...defaultLayer, ...override } : defaultLayer,
				isDefault: true,
				isCustomized: Boolean(override),
				isDeleted: hiddenIds.includes(defaultLayer.id)
			}
		}),
		...customLayers.map((layer) => ({ layer, isDefault: false, isCustomized: false, isDeleted: false }))
	]
	// Maps need at least one layer to fall back to
	const canDeleteLayer = rows.filter(({ isDeleted }) => !isDeleted).length > 1
	const deleteDisabledReason = __('At least one map layer is required.', 'mappps')
	const draftErrors = getDraftErrors(draft)
	const hasDraftInput = draft.label !== '' || draft.url !== ''

	useEffect(() => {
		apiFetch<SettingsResponse>({ path: SETTINGS_PATH })
			.then((settings) => {
				if (!(OPTION_NAME in settings) || !(HIDDEN_OPTION_NAME in settings)) {
					throw new Error(__('The map layers settings are not available in the REST API.', 'mappps'))
				}
				setSavedLayers(toArray<TileLayer>(settings[OPTION_NAME]))
				setHiddenIds(toArray<string>(settings[HIDDEN_OPTION_NAME]))
			})
			.catch((error: unknown) => {
				setNotice({ status: 'error', message: getErrorMessage(error, __('The map layers could not be loaded.', 'mappps')) })
			})
			.finally(() => setIsLoading(false))
	}, [])

	const markDirty = () => {
		setIsDirty(true)
		setNotice(null)
	}

	const updateSavedLayers = (layers: TileLayer[]) => {
		setSavedLayers(layers)
		markDirty()
	}

	// Deleting a built-in layer also drops its customization
	const hideDefaultLayer = (id: string) => {
		setHiddenIds([...hiddenIds, id])
		updateSavedLayers(savedLayers.filter((layer) => layer.id !== id))
		if (draft.id === id) {
			resetDraft()
		}
	}

	const restoreDefaultLayer = (id: string) => {
		setHiddenIds(hiddenIds.filter((hiddenId) => hiddenId !== id))
		markDirty()
	}

	const updateDraft = (changes: Partial<Draft>) => {
		if ('url' in changes) {
			setPreviewFailed(false)
		}
		setDraft((current) => ({ ...current, ...changes }))
	}

	const resetDraft = () => {
		setDraft(EMPTY_DRAFT)
		setIsEditing(false)
		setPreviewFailed(false)
	}

	const startEditing = (layer: TileLayer) => {
		setDraft({ ...EMPTY_DRAFT, ...layer })
		setIsEditing(true)
		setPreviewFailed(false)
	}

	const submitDraft = () => {
		if (draftErrors.length) {
			return
		}

		const id = isEditing ? draft.id : getUniqueId(draft.label, [...defaultIds, ...savedLayers.map((layer) => layer.id)])
		const layer = toLayer({ ...draft, id })
		const exists = savedLayers.some((item) => item.id === id)

		updateSavedLayers(exists ? savedLayers.map((item) => (item.id === id ? layer : item)) : [...savedLayers, layer])
		resetDraft()
	}

	const removeSavedLayer = (id: string) => {
		updateSavedLayers(savedLayers.filter((layer) => layer.id !== id))
		if (draft.id === id) {
			resetDraft()
		}
	}

	const save = async () => {
		setIsSaving(true)
		setNotice(null)
		try {
			const settings = await apiFetch<SettingsResponse>({
				path: SETTINGS_PATH,
				method: 'POST',
				data: { [OPTION_NAME]: savedLayers, [HIDDEN_OPTION_NAME]: hiddenIds }
			})
			setSavedLayers(toArray<TileLayer>(settings[OPTION_NAME]))
			setHiddenIds(toArray<string>(settings[HIDDEN_OPTION_NAME]))
			setIsDirty(false)
			setNotice({ status: 'success', message: __('Map layers saved.', 'mappps') })
		} catch (error: unknown) {
			setNotice({ status: 'error', message: getErrorMessage(error, __('The map layers could not be saved.', 'mappps')) })
		} finally {
			setIsSaving(false)
		}
	}

	if (isLoading) {
		return (
			<section className="tile-layers-settings" id="map-layers">
				<h2>{__('Map layers', 'mappps')}</h2>
				<Spinner />
			</section>
		)
	}

	return (
		<section className="tile-layers-settings" id="map-layers">
			<h2>{__('Map layers', 'mappps')}</h2>
			<p>
				{__(
					'Some providers now require an API key: edit the layer and paste the tile URL including your key. CARTO layers were removed for this reason; add them back with your key if needed. Layers listed here are available in the "Map tiles" setting of the Mappps blocks. Maps using a deleted layer show the first available one.',
					'mappps'
				)}
			</p>
			<p>{__('API keys used in tile URLs are visible to visitors: restrict them to your domain in the provider dashboard.', 'mappps')}</p>

			{notice && (
				<Notice status={notice.status} onRemove={() => setNotice(null)}>
					{notice.message}
				</Notice>
			)}

			<table className="widefat striped tile-layers-settings__table">
				<thead>
					<tr>
						<th scope="col">{__('Label', 'mappps')}</th>
						<th scope="col">{__('Tile URL', 'mappps')}</th>
						<th scope="col">{__('Max zoom', 'mappps')}</th>
						<th scope="col">{__('Actions', 'mappps')}</th>
					</tr>
				</thead>
				<tbody>
					{rows.map(({ isCustomized, isDefault, isDeleted, layer }) => (
						<tr key={layer.id} className={isDeleted ? 'table__row table__row--deleted' : 'table__row'}>
							<td>
								<strong>{layer.label}</strong>
								{isCustomized && <span className="table__badge">{__('Edited', 'mappps')}</span>}
								{isDeleted && <span className="table__badge">{__('Deleted', 'mappps')}</span>}
							</td>
							<td>
								<code>{layer.url}</code>
							</td>
							<td>{layer.maxZoom}</td>
							<td>
								<span className="tile-layers-settings__actions">
									{isDeleted ? (
										<Button size="compact" variant="secondary" onClick={() => restoreDefaultLayer(layer.id)}>
											{__('Restore', 'mappps')}
										</Button>
									) : (
										<>
											<Button size="compact" variant="secondary" onClick={() => startEditing(layer)}>
												{__('Edit', 'mappps')}
											</Button>
											{isCustomized && (
												<Button size="compact" variant="tertiary" onClick={() => removeSavedLayer(layer.id)}>
													{__('Reset', 'mappps')}
												</Button>
											)}
											<Button
												accessibleWhenDisabled
												isDestructive
												disabled={!canDeleteLayer}
												size="compact"
												variant="tertiary"
												onClick={() => (isDefault ? hideDefaultLayer(layer.id) : removeSavedLayer(layer.id))}
											>
												{__('Delete', 'mappps')}
											</Button>
										</>
									)}
								</span>
							</td>
						</tr>
					))}
				</tbody>
			</table>

			{!canDeleteLayer && <p>{deleteDisabledReason}</p>}

			<fieldset className="tile-layers-settings__form">
				<legend>{isEditing ? /* translators: %s: layer label */ sprintf(__('Edit "%s"', 'mappps'), draft.label) : __('Add a layer', 'mappps')}</legend>
				<TextControl __next40pxDefaultSize __nextHasNoMarginBottom label={__('Label', 'mappps')} value={draft.label} onChange={(label) => updateDraft({ label })} />
				<TextControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					help={__('Tile URL template, e.g. https://tiles.example.com/{z}/{x}/{y}.png?api_key=YOUR_KEY. Supports {s} and {r}.', 'mappps')}
					label={__('Tile URL', 'mappps')}
					value={draft.url}
					onChange={(url) => updateDraft({ url })}
				/>
				<TextControl
					__next40pxDefaultSize
					__nextHasNoMarginBottom
					help={__('Credits required by the provider. Links are allowed.', 'mappps')}
					label={__('Attribution', 'mappps')}
					value={draft.attribution}
					onChange={(attribution) => updateDraft({ attribution })}
				/>
				<NumberControl __next40pxDefaultSize label={__('Max zoom', 'mappps')} max={MAX_ZOOM_LIMIT} min={0} value={draft.maxZoom} onChange={(maxZoom) => updateDraft({ maxZoom })} />

				{!getUrlErrors(draft.url.trim()).length && (
					<div className="tile-layers-settings__preview">
						<img
							alt={__('Tile preview', 'mappps')}
							height="128"
							referrerPolicy="strict-origin-when-cross-origin"
							src={getPreviewUrl(draft.url.trim())}
							width="128"
							onError={() => setPreviewFailed(true)}
							onLoad={() => setPreviewFailed(false)}
						/>
						{previewFailed && <p className="preview__error">{__('The tile could not be loaded: check the URL and the API key.', 'mappps')}</p>}
					</div>
				)}

				{hasDraftInput && draftErrors.length > 0 && (
					<ul className="tile-layers-settings__errors">
						{draftErrors.map((error) => (
							<li key={error}>{error}</li>
						))}
					</ul>
				)}

				<div className="tile-layers-settings__actions">
					<Button accessibleWhenDisabled disabled={draftErrors.length > 0} variant="secondary" onClick={submitDraft}>
						{isEditing ? __('Update layer', 'mappps') : __('Add layer', 'mappps')}
					</Button>
					{isEditing && (
						<Button variant="tertiary" onClick={resetDraft}>
							{__('Cancel', 'mappps')}
						</Button>
					)}
				</div>
			</fieldset>

			<div className="tile-layers-settings__actions">
				<Button accessibleWhenDisabled disabled={!isDirty || isSaving} isBusy={isSaving} variant="primary" onClick={save}>
					{__('Save map layers', 'mappps')}
				</Button>
				{isDirty && !isSaving && <span>{__('Unsaved changes', 'mappps')}</span>}
			</div>
		</section>
	)
}
