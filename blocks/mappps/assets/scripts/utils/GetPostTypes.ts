import { store as coreStore } from '@wordpress/core-data'
import { useSelect } from '@wordpress/data'

import type { PostTypesResult } from '../types'

type PostType = NonNullable<PostTypesResult['types']>[number]

const POST_TYPES_TO_EXCLUDE = ['page', 'attachment', 'nav_menu_item', 'wp_block', 'wp_template', 'wp_template_part', 'wp_navigation', 'wp_font_family', 'wp_font_face']

// Get all post types and filter them with an array of unwanted ones
export default function GetPostTypes(): PostTypesResult {
	const postTypes = useSelect((select) => {
		const { getPostTypes } = select(coreStore)
		return getPostTypes({ per_page: -1 }) as PostType[] | null
	}, [])

	return {
		types: postTypes ? postTypes.filter((postType) => !POST_TYPES_TO_EXCLUDE.includes(postType.slug)) : postTypes,
		resolved: postTypes !== null
	}
}
