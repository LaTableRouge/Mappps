import { SelectControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { LegacyPost, MapppsSetAttributes, PostTypesResult } from '../../types'

type SelectPostTypeProps = {
	defaultValue?: string
	postTypes: PostTypesResult
	setAttributes: MapppsSetAttributes
	setQueriedPosts: (posts: LegacyPost[]) => void
}

export default function SelectPostType({ defaultValue, postTypes, setAttributes, setQueriedPosts }: SelectPostTypeProps) {
	const options: { label: string; value: string }[] = []
	postTypes.types?.forEach((postType) => {
		options.push({ label: postType.name, value: postType.slug })
	})

	return (
		<SelectControl
			defaultValue={defaultValue}
			label={__('Post type', 'mappps')}
			options={options}
			onChange={(value: string) => {
				const selectedPostType = postTypes.types?.find((postType) => postType.slug === value)

				setQueriedPosts([])
				setAttributes({
					postType: selectedPostType?.slug ?? '',
					postTypeRestBase: selectedPostType?.rest_base ?? '',
					postTypeRestNamespace: selectedPostType?.rest_namespace ?? '',
					taxonomies: [],
					selectedTaxonomies: [],
					categories: {},
					selectedCategories: []
					// selectedPosts: []
				})
			}}
		/>
	)
}
