import { sluggify } from '../../../../../src/helpers/scripts/functions'
import type { FiltersTerms, QueriedPost } from '../../../../../src/types/blocks'

export default function FilterPosts(posts: QueriedPost[] = [], filterValues: FiltersTerms = {}, searchValue = ''): QueriedPost[] {
	if (!searchValue && !Object.keys(filterValues).length) {
		return posts
	}

	let filteredPosts = posts

	if (Object.keys(filterValues).length) {
		const postsMatchingFilters = filteredPosts.filter((post) => {
			let filteredPost = false

			for (const taxonomy in filterValues) {
				// Taxonomy REST bases hold the post's term ids
				const postTermIds = post[taxonomy]
				if (Array.isArray(postTermIds)) {
					const categories = filterValues[taxonomy].terms

					const checkedCategories = categories.filter((category) => category.checked)
					if (checkedCategories.length) {
						const found = postTermIds.some((id) => checkedCategories.map(({ id }) => id).includes(id))
						if (found) {
							filteredPost = true
							break
						}
					}
				}
			}

			return filteredPost
		})

		if (postsMatchingFilters.length) {
			filteredPosts = postsMatchingFilters
		}
	}

	if (searchValue) {
		const compareRegex = new RegExp(sluggify(searchValue) ?? '', '')
		filteredPosts = filteredPosts.filter((post) => post.slug.match(compareRegex))
	}

	return filteredPosts
}
