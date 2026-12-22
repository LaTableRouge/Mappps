import { SelectControl, Spinner } from '@wordpress/components'
import { useEffect } from '@wordpress/element'
import { __ } from '@wordpress/i18n'

import type { LegacyPost, MapppsSetAttributes } from '../../types'
import GetTaxonomies from '../../utils/GetTaxonomies'

type SelectTaxonomiesProps = {
	defaultValue?: string[]
	postType: string
	setAttributes: MapppsSetAttributes
	setQueriedPosts: (posts: LegacyPost[]) => void
}

export default function SelectTaxonomies({ defaultValue, postType, setAttributes, setQueriedPosts }: SelectTaxonomiesProps) {
	const { resolved, taxonomies } = GetTaxonomies(postType)

	const options: { label: string; value: string }[] = []
	if (taxonomies && taxonomies.length) {
		taxonomies.forEach((taxonomy) => {
			options.push({ label: taxonomy.name, value: taxonomy.slug })
		})
	}

	useEffect(() => {
		if (resolved && taxonomies && Object.keys(taxonomies).length) {
			setAttributes({ taxonomies })
		}
	}, [resolved])

	if (resolved) {
		return (
			<>
				{}
				{taxonomies?.length ? (
					<SelectControl
						multiple
						defaultValue={defaultValue}
						label={__('Taxonomies', 'mappps')}
						options={options}
						onChange={(value: string[]) => {
							setQueriedPosts([])
							setAttributes({
								selectedTaxonomies: value,
								categories: {},
								selectedCategories: []
								// selectedPosts: []
							})
						}}
					/>
				) : (
					__('No taxonomies could be recovered.', 'mappps')
				)}
			</>
		)
	} else {
		return <Spinner />
	}
}
