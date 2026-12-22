import { SelectControl, Spinner } from '@wordpress/components'
import { useEffect } from '@wordpress/element'
import { __ } from '@wordpress/i18n'

import type { LegacyPost, MapppsSetAttributes } from '../../types'
import GetCategories from '../../utils/GetCategories'

type SelectCategoriesProps = {
	defaultValue?: string[]
	setAttributes: MapppsSetAttributes
	setQueriedPosts: (posts: LegacyPost[]) => void
	taxonomies: string[]
}

export default function SelectCategories({ defaultValue, setAttributes, setQueriedPosts, taxonomies }: SelectCategoriesProps) {
	const { categories, resolved } = GetCategories(taxonomies)

	useEffect(() => {
		if (resolved && Object.keys(categories).length) {
			setAttributes({ categories })
		}
	}, [resolved])

	const options: { label: string; value: string }[] = []
	if (Object.keys(categories).length) {
		for (const key in categories) {
			if (Object.hasOwnProperty.call(categories, key)) {
				const elements = categories[key]
				if (elements.length) {
					elements.forEach((element) => {
						options.push({ label: element.name, value: `${element.id}` })
					})
				}
			}
		}
	}

	if (resolved) {
		return (
			<>
				{}
				{Object.keys(categories).length ? (
					<SelectControl
						multiple
						defaultValue={defaultValue}
						label={__('Categories', 'mappps')}
						options={options}
						onChange={(value: string[]) => {
							setQueriedPosts([])
							setAttributes({
								selectedCategories: value
								// selectedPosts: []
							})
						}}
					/>
				) : (
					__('No categories could be recovered.', 'mappps')
				)}
			</>
		)
	} else {
		return <Spinner />
	}
}
