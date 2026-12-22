import { useCallback, useEffect, useRef, useState } from '@wordpress/element'
import { __ } from '@wordpress/i18n'
import { OpenStreetMapProvider } from 'leaflet-geosearch'
import type { FormEvent, KeyboardEvent } from 'react'

import type { SelectedSearchResult } from '../../../../../../src/types/map'

type SearchResult = Awaited<ReturnType<OpenStreetMapProvider['search']>>[number]

type SearchProps = {
	limitedSearch: boolean
	setMobileIsMapDisplayed: (isDisplayed: boolean) => void
	setSearchValue: (value: string) => void
	setSelectedSearchResult: (result: SelectedSearchResult) => void
}

type SearchForm = HTMLFormElement & { s: HTMLInputElement }

export default function Search({ limitedSearch, setMobileIsMapDisplayed, setSearchValue, setSelectedSearchResult }: SearchProps) {
	const [results, setResults] = useState<SearchResult[]>([])
	const [showReset, setShowReset] = useState('none')
	const [showResults, setShowResults] = useState(false)

	// Close search results on click outside
	const mobileMenuRef = useRef<HTMLDivElement>(null)
	const closeOpenMenus = useCallback((e: MouseEvent) => {
		// Cast rather than `instanceof Node`: in the iframed editor the target belongs to another realm
		if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
			setShowResults(false)
		}
	}, [])
	useEffect(() => {
		// Use the element's own document: in the iframed editor, the block lives in the canvas iframe
		const ownerDocument = mobileMenuRef.current?.ownerDocument ?? document
		ownerDocument.addEventListener('mousedown', closeOpenMenus)
		return () => ownerDocument.removeEventListener('mousedown', closeOpenMenus)
	}, [closeOpenMenus])

	const provider = new OpenStreetMapProvider()

	const resetForm = () => {
		setSelectedSearchResult({})
		setSearchValue('')
		setShowReset('none')
		setResults([])
		setShowResults(false)
	}

	return (
		<div ref={mobileMenuRef} className="sidebar__search-wrapper">
			<form
				className="search-wrapper__form"
				role="search"
				onReset={() => {
					// e.preventDefault()

					resetForm()
				}}
				onSubmit={(e: FormEvent<SearchForm>) => {
					e.preventDefault()

					const searchInputValue = e.currentTarget.s.value

					if (!searchInputValue.length) {
						return
					}

					if (limitedSearch) {
						// Search only in posts
						setSelectedSearchResult({})
						setSearchValue(searchInputValue)
					} else {
						// Search worldwide
						provider.search({ query: searchInputValue }).then(function (searchResults) {
							setResults(searchResults)
							setShowResults(true)
							setSelectedSearchResult({})
							setSearchValue('')
						})
					}
				}}
			>
				<input
					className="form__input"
					name="s"
					placeholder={__('Search...', 'mappps')}
					type="search"
					onKeyUp={(e: KeyboardEvent<HTMLInputElement>) => {
						e.preventDefault()

						if (e.currentTarget.value.length) {
							setShowReset('')
						} else {
							resetForm()
						}
					}}
				/>

				<button aria-label={__('Clear', 'mappps')} className="form__button form__button--reset" style={{ display: showReset }} title={__('Clear', 'mappps')} type="reset">
					<span className="icon-mappps-cross"></span>
					<span className="screen-reader-text">{__('Clear', 'mappps')}</span>
				</button>

				<button aria-label={__('Search', 'mappps')} className="form__button form__button--submit" title={__('Search', 'mappps')} type="submit">
					<span className="icon-mappps-search"></span>
					<span className="screen-reader-text">{__('Search', 'mappps')}</span>
				</button>
			</form>

			{!limitedSearch && showResults && (
				<div className="search-wrapper__results">
					<ul>
						{results.map((result, index) => (
							<li
								key={index}
								onClick={() => {
									setSelectedSearchResult(result)
									setMobileIsMapDisplayed(true)
									setShowResults(false)
								}}
							>
								<span>{result.label}</span>
							</li>
						))}
					</ul>
				</div>
			)}
		</div>
	)
}
