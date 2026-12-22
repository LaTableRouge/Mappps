import { __ } from '@wordpress/i18n'
import type { FormEvent, MouseEvent } from 'react'

import type { FiltersTerms, FilterTaxonomy, QueriedPost } from '../../../../../src/types/blocks'
import FilterPosts from '../utils/FilterPosts'
import GetFilterCount from '../utils/GetFiltersCount'

type FiltersProps = {
	filtersOpen: boolean
	posts: QueriedPost[]
	queriedPosts: QueriedPost[]
	searchValue: string
	setFilters: (filters: FiltersTerms) => void
	setFiltersCount: (count: number) => void
	setFiltersOpen: (isOpen: boolean) => void
	setPosts: (posts: QueriedPost[]) => void
	tempFilters: FiltersTerms
}

// Copy of `filters` where the terms of `taxonomy` (only `termId` when given) are (un)checked
const withCheckedTerms = (filters: FiltersTerms, taxonomy: string, checked: boolean, termId?: number): FiltersTerms => ({
	...filters,
	[taxonomy]: {
		...filters[taxonomy],
		terms: filters[taxonomy].terms.map((term) => (termId === undefined || term.id === termId ? { ...term, checked } : term))
	}
})

export default function Filters({ filtersOpen, posts, queriedPosts, searchValue, setFilters, setFiltersCount, setFiltersOpen, setPosts, tempFilters }: FiltersProps) {
	const handleTaxonomyChange = (e: HTMLInputElement, taxonomy: string) => {
		updateFilters(withCheckedTerms(tempFilters, taxonomy, e.checked))
	}

	const handleCategoryChange = (e: HTMLInputElement, taxonomy: string, categoryId: number) => {
		updateFilters(withCheckedTerms(tempFilters, taxonomy, e.checked, Number(categoryId)))
	}

	const updateFilters = (filters: FiltersTerms) => {
		setFilters(filters)
		setPosts(FilterPosts(posts, filters, searchValue))
		setFiltersCount(GetFilterCount(filters))
	}

	const handleReset = () => {
		const resetFilters = Object.entries(tempFilters).reduce<FiltersTerms>((acc, [key, taxonomy]) => {
			acc[key] = {
				...taxonomy,
				checked: false,
				terms: taxonomy.terms.map((category) => ({
					...category,
					checked: false
				}))
			}
			return acc
		}, {})

		setFilters(resetFilters)
		setFiltersCount(0)
		setPosts(FilterPosts(queriedPosts, resetFilters, searchValue))
	}

	const handleClose = (e: MouseEvent<HTMLButtonElement>) => {
		e.preventDefault()
		setFiltersOpen(false)
	}

	const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		setFiltersOpen(false)
	}

	if (!Object.keys(tempFilters).length) {
		return null
	}

	const isTaxonomyChecked = (taxonomy: FilterTaxonomy) => {
		return taxonomy.terms.every((category) => category.checked)
	}

	// Check if there's only one taxonomy
	const taxonomyCount = Object.keys(tempFilters).length
	const hasOnlyOneTaxonomy = taxonomyCount === 1

	return (
		<form className="filters-form" data-open={filtersOpen} onReset={handleReset} onSubmit={handleSubmit}>
			<div className="filters-form__header">
				<div className="header__title">{__('Filters', 'mappps')}</div>
				<button
					aria-label={__('Close filters', 'mappps')}
					className="custom-button custom-button__only-icon header__close"
					title={__('Close filters', 'mappps')}
					type="button"
					onClick={handleClose}
				>
					<span className="icon-mappps-cross" />
					<span className="screen-reader-text">{__('Close filters', 'mappps')}</span>
				</button>
			</div>

			<ul className="filters-form__list">
				{Object.entries(tempFilters).map(([taxonomy, data], index) => (
					<li key={index} className="list__element">
						{/* Only show taxonomy checkbox if there's more than one taxonomy */}
						{!hasOnlyOneTaxonomy ? (
							<label htmlFor={taxonomy}>
								<input checked={isTaxonomyChecked(data)} id={taxonomy} name={taxonomy} type="checkbox" onChange={(e) => handleTaxonomyChange(e.target, taxonomy)} />
								<span>{data.name}</span>
							</label>
						) : (
							<div>
								<span>{data.name}</span>
							</div>
						)}

						<ul className="list__sublist">
							{data.terms.map((category, catIndex) => (
								<li key={catIndex} className="list__element">
									<label htmlFor={`${taxonomy}---${category.id}`}>
										<input
											checked={category.checked ?? false}
											id={`${taxonomy}---${category.id}`}
											name={`${taxonomy}---${category.id}`}
											type="checkbox"
											onChange={(e) => handleCategoryChange(e.target, taxonomy, category.id)}
										/>
										<span>{category.name}</span>
									</label>
								</li>
							))}
						</ul>
					</li>
				))}
			</ul>

			<div className="filters-form__footer">
				<button aria-label={__('Reset', 'mappps')} className="custom-button footer__reset" title={__('Reset', 'mappps')} type="reset">
					{__('Reset', 'mappps')}
				</button>

				<button aria-label={__('Filter', 'mappps')} className="custom-button footer__submit" title={__('Filter', 'mappps')} type="submit">
					{__('Filter', 'mappps')}
				</button>
			</div>
		</form>
	)
}
