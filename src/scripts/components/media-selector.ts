import { __ } from '@wordpress/i18n'

import type { WpMediaFrame } from '../../types/global'

type MediaSelectorOptions = {
	previewSize: string
	mediaLibraryTitle: string
	mediaLibraryButtonText: string
	selectButtonText: string
	removeButtonText: string
	previewAltText: string
	selectButtonAriaLabel: string
	removeButtonAriaLabel: string
	mediaTypes: string[]
	allowMultiple: boolean
}

// Stored as JSON in the custom field
type PictureData = {
	id: number | ''
	width: number
	height: number
	url: string
	alt: string
}

type InputElement = HTMLTextAreaElement | HTMLInputElement

/**
 * MediaSelector class for handling WordPress media library integration
 * Provides functionality to select, preview, and manage images in custom fields
 */
export default class MediaSelector {
	private static _observer: MutationObserver | null = null

	private inputElement: InputElement
	private fieldName: string
	private isTextarea: boolean
	private options: MediaSelectorOptions

	// DOM elements
	private mediaSelectorDiv: HTMLDivElement | null = null
	private selectButton: HTMLButtonElement | null = null
	private removeButton: HTMLButtonElement | null = null
	private preview: HTMLImageElement | null = null

	/**
	 * Initialize the MediaSelector and set up all media selector instances
	 * @param fieldNames - Field name(s) to target for media selection
	 * @param options - Configuration options for the media selector
	 */
	static init(fieldNames: string | string[] = 'mappps_marker', options: Partial<MediaSelectorOptions> = {}): void {
		// Normalize fieldNames to array
		const fields = Array.isArray(fieldNames) ? fieldNames : [fieldNames]

		// Initialize existing fields
		fields.forEach((fieldName) => {
			// Initialize WordPress native custom fields
			const nameInputs = document.querySelectorAll<HTMLInputElement>(`input[value="${fieldName}"]`)

			nameInputs.forEach((nameInput) => {
				const parentRow = nameInput.closest('tr')
				if (parentRow) {
					// Return early if the media selector container already exists
					if (parentRow.querySelector('.media-selector-container')) {
						return
					}

					const textarea = parentRow.querySelector('textarea')
					if (textarea) {
						new MediaSelector(textarea, fieldName, options)
					}
				}
			})

			// Initialize ACF fields
			const acfFields = document.querySelectorAll<HTMLElement>(`.acf-field[data-name="${fieldName}"]`)

			acfFields.forEach((acfField) => {
				// Return early if the media selector container already exists
				if (acfField.querySelector('.media-selector-container')) {
					return
				}

				const input = acfField.querySelector<HTMLInputElement>('input[type="text"]')
				if (input) {
					new MediaSelector(input, fieldName, options)
				}
			})
		})

		// Set up MutationObserver to watch for new fields
		MediaSelector.setupObserver(fields, options)
	}

	/**
	 * Set up MutationObserver to watch for new custom field rows
	 * @param fieldNames - Field names to watch for
	 * @param options - Configuration options
	 */
	static setupObserver(fieldNames: string[], options: Partial<MediaSelectorOptions>): void {
		// Find the custom fields container (usually a table or div)
		const customFieldsContainer = document.querySelector('.postbox-container #list-table') || document.body

		const observer = new MutationObserver((mutationsList) => {
			mutationsList.forEach((mutation) => {
				mutation.addedNodes.forEach((addedNode) => {
					// Check if the added node is an element
					if (addedNode instanceof Element) {
						fieldNames.forEach((fieldName) => {
							// Check for WordPress native custom fields (table rows)
							// If it's a table row, check it directly, if it's a container, find all table rows within it
							const rowsToCheck = addedNode instanceof HTMLTableRowElement ? [addedNode] : Array.from(addedNode.querySelectorAll('tr'))

							rowsToCheck.forEach((row) => {
								const nameInput = row.querySelector(`input[value="${fieldName}"]`)
								if (nameInput) {
									// Check if media selector already exists
									if (!row.querySelector('.media-selector-container')) {
										const textarea = row.querySelector('textarea')
										if (textarea) {
											new MediaSelector(textarea, fieldName, options)
										}
									}
								}
							})

							// Check for ACF fields
							// If it's an ACF field, check it directly, if it's a container, find all ACF fields within it
							const acfFieldsToCheck: HTMLElement[]
								= addedNode instanceof HTMLElement && addedNode.classList.contains('acf-field') && addedNode.getAttribute('data-name') === fieldName
									? [addedNode]
									: Array.from(addedNode.querySelectorAll<HTMLElement>(`.acf-field[data-name="${fieldName}"]`))

							acfFieldsToCheck.forEach((acfField) => {
								// Check if media selector already exists
								if (!acfField.querySelector('.media-selector-container')) {
									const input = acfField.querySelector<HTMLInputElement>('input[type="text"]')
									if (input) {
										new MediaSelector(input, fieldName, options)
									}
								}
							})
						})
					}
				})
			})
		})

		// Start observing
		observer.observe(customFieldsContainer, {
			subtree: true,
			childList: true
		})

		// Store observer reference for potential cleanup
		MediaSelector._observer = observer
	}

	/**
	 * Stop the MutationObserver
	 */
	static stopObserver(): void {
		if (MediaSelector._observer) {
			MediaSelector._observer.disconnect()
			MediaSelector._observer = null
		}
	}

	/**
	 * Create a new MediaSelector instance
	 * @param inputElement - The textarea or input element to store data
	 * @param fieldName - The field name this selector is for
	 * @param options - Configuration options
	 */
	constructor(inputElement: InputElement, fieldName = 'mappps_marker', options: Partial<MediaSelectorOptions> = {}) {
		this.inputElement = inputElement
		this.fieldName = fieldName
		this.isTextarea = inputElement.tagName === 'TEXTAREA'
		this.options = {
			previewSize: '100px',
			mediaLibraryTitle: __('Select picture', 'mappps'),
			mediaLibraryButtonText: __('Use this picture', 'mappps'),
			selectButtonText: __('Select picture', 'mappps'),
			removeButtonText: __('Remove picture', 'mappps'),
			previewAltText: __('Image preview', 'mappps'),
			selectButtonAriaLabel: __('Select picture', 'mappps'),
			removeButtonAriaLabel: __('Remove picture', 'mappps'),
			mediaTypes: ['image'],
			allowMultiple: false,
			...options
		}

		this.init()
	}

	/**
	 * Initialize the media selector by creating DOM elements and setting up event listeners
	 */
	init(): void {
		this.hideInputElement()
		this.createMediaSelectorElements()
		this.setupEventListeners()
		this.loadStoredData()
	}

	/**
	 * Hide the original textarea or input element
	 */
	hideInputElement(): void {
		this.inputElement.style.display = 'none'
	}

	/**
	 * Create all necessary DOM elements for the media selector
	 */
	createMediaSelectorElements(): void {
		// Create main container
		const mediaSelectorDiv = document.createElement('div')
		mediaSelectorDiv.classList.add('media-selector-container')
		mediaSelectorDiv.setAttribute('data-field-name', this.fieldName)

		// Create button container
		const buttonContainerDiv = document.createElement('div')
		buttonContainerDiv.classList.add('media-selector-container__button-wrapper')

		// Create select button
		const selectButton = document.createElement('button')
		selectButton.classList.add('button-wrapper__button', 'button-wrapper__button--add', 'button', 'button-small')
		selectButton.setAttribute('aria-label', this.options.selectButtonAriaLabel)
		selectButton.innerText = this.options.selectButtonText

		// Create remove button
		const removeButton = document.createElement('button')
		removeButton.setAttribute('aria-label', this.options.removeButtonAriaLabel)
		removeButton.classList.add('button-wrapper__button', 'button-wrapper__button--remove', 'is-destructive', 'is-secondary', 'components-button', 'button-small')
		removeButton.innerText = this.options.removeButtonText

		// Create preview image
		const preview = document.createElement('img')
		preview.alt = this.options.previewAltText
		preview.style.width = this.options.previewSize
		preview.style.height = this.options.previewSize
		preview.classList.add('media-selector-container__preview')

		// Assemble the DOM structure
		this.inputElement.after(mediaSelectorDiv)
		mediaSelectorDiv.append(preview, buttonContainerDiv)
		buttonContainerDiv.append(selectButton, removeButton)

		this.mediaSelectorDiv = mediaSelectorDiv
		this.selectButton = selectButton
		this.removeButton = removeButton
		this.preview = preview
	}

	/**
	 * Set up all event listeners
	 */
	setupEventListeners(): void {
		this.setupSelectButtonListener()
		this.setupRemoveButtonListener()
	}

	/**
	 * Set up the select button and the preview click event listener
	 */
	setupSelectButtonListener(): void {
		if (!this.selectButton || !this.preview) {
			return
		}

		;[this.selectButton, this.preview].forEach((button) => {
			button.addEventListener('click', (e) => {
				e.preventDefault()
				this.openMediaLibrary()
			})
		})
	}

	/**
	 * Set up the remove button click event listener
	 */
	setupRemoveButtonListener(): void {
		if (!this.removeButton || !this.preview || !this.inputElement) {
			return
		}

		this.removeButton.addEventListener('click', (e) => {
			e.preventDefault()
			this.clearMedia()
		})
	}

	/**
	 * Open the WordPress media library
	 */
	openMediaLibrary(): void {
		// wp.media is WordPress's built-in media library API
		const frame = wp.media({
			title: this.options.mediaLibraryTitle,
			button: {
				text: this.options.mediaLibraryButtonText
			},
			multiple: this.options.allowMultiple,
			library: {
				type: this.options.mediaTypes.join(',')
			}
		})

		frame.on('select', () => {
			this.handleMediaSelection(frame)
		})

		// Open the media library
		frame.open()
	}

	/**
	 * Handle the media selection from the WordPress media library
	 * @param frame - The WordPress media frame object
	 */
	handleMediaSelection(frame: WpMediaFrame): void {
		// Get the selected attachment object
		const attachment = frame.state().get('selection').first().toJSON()

		// Create a complete picture object with all needed data
		const pictureObject: PictureData = {
			id: attachment?.id ?? '',
			width: attachment?.media_details?.width ?? 0,
			height: attachment?.media_details?.height ?? 0,
			url: attachment?.source_url ?? attachment?.url ?? '',
			alt: attachment?.alt_text ?? ''
		}

		// Store the complete picture object as stringified JSON
		// Use innerText for textarea, value for input
		if (this.isTextarea) {
			this.inputElement.innerText = JSON.stringify(pictureObject)
		} else {
			this.inputElement.value = JSON.stringify(pictureObject)
		}

		// Update the preview with the new image
		if (this.preview) {
			this.preview.src = pictureObject.url
		}
	}

	/**
	 * Clear the selected media
	 */
	clearMedia(): void {
		// Use innerText for textarea, value for input
		if (this.isTextarea) {
			this.inputElement.innerText = ''
		} else {
			this.inputElement.value = ''
		}
		if (this.preview) {
			this.preview.src = ''
		}
	}

	/**
	 * Load and display stored media data
	 */
	loadStoredData(): void {
		if (!this.preview) return

		try {
			// Get stored value - use innerText for textarea, value for input
			const storedValue = this.isTextarea ? this.inputElement.innerText : this.inputElement.value

			// Try to parse the stored JSON object
			const pictureData: Partial<PictureData> | null = JSON.parse(storedValue)

			if (pictureData && pictureData.url) {
				// Set the preview image from stored data
				this.preview.src = pictureData.url
				this.preview.alt = pictureData.alt || ''
			}
		} catch (error) {
			// If parsing fails, it might be just an ID (legacy data)
			console.warn('Could not parse stored data, might be legacy ID format:', error)
		}
	}

	/**
	 * Get the current media data
	 * @returns The current media data or null if none
	 */
	getMediaData(): Partial<PictureData> | null {
		try {
			// Get stored value - use innerText for textarea, value for input
			const storedValue = this.isTextarea ? this.inputElement.innerText : this.inputElement.value
			return JSON.parse(storedValue)
		} catch (error) {
			// If parsing fails, it might be just an ID (legacy data)
			console.warn('Could not parse stored data, might be legacy ID format:', error)
			return null
		}
	}

	/**
	 * Set media data programmatically
	 * @param mediaData - The media data to set
	 */
	setMediaData(mediaData: Partial<PictureData>): void {
		// Use innerText for textarea, value for input
		if (this.isTextarea) {
			this.inputElement.innerText = JSON.stringify(mediaData)
		} else {
			this.inputElement.value = JSON.stringify(mediaData)
		}
		if (this.preview && mediaData.url) {
			this.preview.src = mediaData.url
			this.preview.alt = mediaData.alt || ''
		}
	}

	/**
	 * Check if media is currently selected
	 * @returns True if media is selected
	 */
	hasMedia(): boolean {
		const data = this.getMediaData()
		return Boolean(data?.url && data.url.length > 0)
	}

	/**
	 * Destroy the media selector instance
	 */
	destroy(): void {
		// Remove event listeners
		if (this.selectButton) {
			this.selectButton.replaceWith(this.selectButton.cloneNode(true))
		}
		if (this.removeButton) {
			this.removeButton.replaceWith(this.removeButton.cloneNode(true))
		}

		// Remove DOM elements
		if (this.mediaSelectorDiv) {
			this.mediaSelectorDiv.remove()
		}

		// Show input element again
		this.inputElement.style.display = ''

		// Clear references
		this.mediaSelectorDiv = null
		this.selectButton = null
		this.removeButton = null
		this.preview = null
	}
}
