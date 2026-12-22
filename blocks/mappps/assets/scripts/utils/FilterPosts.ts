import { sluggify } from '../common/functions'
import type { LegacyFilters, LegacyPost } from '../types'

export default function FilterPosts(posts: LegacyPost[] = [], filterValues: LegacyFilters = {}, searchValue = ''): LegacyPost[] {
	if (!searchValue && !Object.keys(filterValues).length) {
		return posts
	}

	if (Object.keys(filterValues).length) {
		const filteredPosts = posts.filter((post) => {
			let filteredPost = false

			for (const taxonomy in filterValues) {
				const postTermIds = post[taxonomy] as number[] | undefined
				if (postTermIds) {
					const categories = filterValues[taxonomy].categories

					const checkedCategoryIds = categories.filter((category) => category.checked).map(({ id }) => id)
					if (checkedCategoryIds.length) {
						const found = postTermIds.some((id) => checkedCategoryIds.includes(id))
						if (found) {
							filteredPost = true
							break
						}
					}
				}
			}

			return filteredPost
		})

		if (filteredPosts.length) {
			posts = filteredPosts
		}
	}

	if (searchValue) {
		const compareRegex = new RegExp(sluggify(searchValue) ?? '', '')
		posts = posts.filter((post) => post.slug.match(compareRegex))
	}

	return posts
}
