import { memo, useCallback, useEffect, useRef, useState } from '@wordpress/element'
import { __ } from '@wordpress/i18n'
import { OpenStreetMapProvider } from 'leaflet-geosearch'
import type { FormEvent, KeyboardEvent } from 'react'

const provider = new OpenStreetMapProvider()

export type SearchResult = Awaited<ReturnType<typeof provider.search>>[number]

type SearchProps = {
	limitedSearch: boolean
	setMobileIsMapDisplayed: (value: boolean) => void
	setSearchValue: (value: string) => void
	setSelectedSearchResult: (value: SearchResult | Record<string, never>) => void
}

// The search input is named `s`
type SearchForm = HTMLFormElement & {
	s: HTMLInputElement
}

function Search({ limitedSearch, setMobileIsMapDisplayed, setSearchValue, setSelectedSearchResult }: SearchProps) {
	const [results, setResults] = useState<SearchResult[]>([])
	const [showReset, setShowReset] = useState('none')
	const [showResults, setShowResults] = useState(false)
	const mobileMenuRef = useRef<HTMLDivElement>(null)

	const resetForm = useCallback(() => {
		setSelectedSearchResult({})
		setSearchValue('')
		setShowReset('none')
		setResults([])
		setShowResults(false)
	}, [setSearchValue, setSelectedSearchResult])

	const handleClickOutside = useCallback((e: MouseEvent) => {
		// Cast instead of `instanceof Node`: targets inside the editor iframe come from another realm
		if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node | null)) {
			setShowResults(false)
		}
	}, [])

	useEffect(() => {
		// Use the element's own document: in the iframed editor, the block lives in the canvas iframe
		const ownerDocument = mobileMenuRef.current?.ownerDocument ?? document
		ownerDocument.addEventListener('mousedown', handleClickOutside)
		return () => ownerDocument.removeEventListener('mousedown', handleClickOutside)
	}, [handleClickOutside])

	const handleSubmit = useCallback(
		async (e: FormEvent<SearchForm>) => {
			e.preventDefault()
			const searchInputValue = e.currentTarget.s.value

			if (!searchInputValue.length) return

			if (limitedSearch) {
				setSelectedSearchResult({})
				setSearchValue(searchInputValue)
			} else {
				const searchResults = await provider.search({ query: searchInputValue })
				setResults(searchResults)
				setShowResults(true)
				setSelectedSearchResult({})
				setSearchValue('')
			}
		},
		[limitedSearch, setSearchValue, setSelectedSearchResult]
	)

	const handleResultClick = useCallback(
		(result: SearchResult) => {
			setSelectedSearchResult(result)
			setMobileIsMapDisplayed(true)
			setShowResults(false)
		},
		[setMobileIsMapDisplayed, setSelectedSearchResult]
	)

	const handleKeyUp = useCallback(
		(e: KeyboardEvent<HTMLInputElement>) => {
			e.preventDefault()
			if (e.currentTarget.value.length) {
				setShowReset('')
			} else {
				resetForm()
			}
		},
		[resetForm]
	)

	return (
		<div ref={mobileMenuRef} className="sidebar__search-wrapper">
			<form className="search-wrapper__form" role="search" onReset={resetForm} onSubmit={handleSubmit}>
				<input className="form__input" name="s" placeholder={__('Search...', 'mappps')} type="search" onKeyUp={handleKeyUp} />

				<button aria-label={__('Clear', 'mappps')} className="form__button form__button--reset" style={{ display: showReset }} title={__('Clear', 'mappps')} type="reset">
					<span className="icon-mappps-cross" />
					<span className="screen-reader-text">{__('Clear', 'mappps')}</span>
				</button>

				<button aria-label={__('Search', 'mappps')} className="form__button form__button--submit" title={__('Search', 'mappps')} type="submit">
					<span className="icon-mappps-search" />
					<span className="screen-reader-text">{__('Search', 'mappps')}</span>
				</button>
			</form>

			{!limitedSearch && showResults && (
				<div className="search-wrapper__results">
					<ul>
						{results.map((result, index) => (
							<li key={index} onClick={() => handleResultClick(result)}>
								<span>{result.label}</span>
							</li>
						))}
					</ul>
				</div>
			)}
		</div>
	)
}

export default memo(Search)
