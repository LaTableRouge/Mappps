import type { MapPost } from '../../../../../../src/types/map'

// Rendered items carry `data-wp-key="post-template-item-{id}"`
const getPostId = (block: HTMLElement): number => {
	let postID = block.dataset.wpKey ?? ''
	if (postID.length) {
		postID = postID.replace('post-template-item-', '')
	}

	return Number(postID)
}

export default function renderPostTemplate(blockId: string, parent: HTMLElement, queriedPosts: MapPost[]): void {
	const postChildBlocks = parent.querySelectorAll<HTMLElement>('.wp-block-mppps-post-template')
	if (postChildBlocks.length) {
		document.addEventListener('mppps-posts', (e) => {
			const details = e.detail
			if (details.id === blockId) {
				const filteredPosts = details.posts
				if (filteredPosts && filteredPosts.length) {
					const filteredPostsIDs = filteredPosts.map(({ id }) => id)

					postChildBlocks.forEach((block) => {
						block.dataset.hidden = `${!filteredPostsIDs.includes(getPostId(block))}`
					})
				}
			}
		})

		document.addEventListener('mppps-selectedPost', (e) => {
			const details = e.detail
			if (details.id === blockId) {
				const selectedPost = details.selectedPost
				if (!('id' in selectedPost)) {
					postChildBlocks.forEach((target) => {
						delete target.dataset.selected
					})

					return
				}

				const target = [...postChildBlocks].find((post) => getPostId(post) === selectedPost.id)

				if (target) {
					postChildBlocks.forEach((target) => {
						delete target.dataset.selected
					})
					target.dataset.selected = 'true'

					// Scroll to the target
					const wrapper = target.closest<HTMLElement>('.post-template__posts-wrapper')
					if (wrapper) {
						wrapper.scroll({ top: target.offsetTop - wrapper.offsetTop, behavior: 'smooth' })
					}
				}
			}
		})

		postChildBlocks.forEach((childBlock) => {
			childBlock.addEventListener('click', (e) => {
				// Don't prevent default if clicking on a link or button
				const target = e.target as Element
				const isLink = target.closest('a') !== null
				const isButton = target.closest('button') !== null
				const isInput = target.closest('input, textarea, select') !== null

				if (isLink || isButton || isInput) {
					return
				}

				e.preventDefault()

				const postID = getPostId(childBlock)

				const selectedPost = queriedPosts.find((post) => post.id === postID)
				if (selectedPost) {
					document.dispatchEvent(
						new CustomEvent('mppps-selectedPost', {
							detail: {
								id: blockId,
								selectedPost
							}
						})
					)

					document.dispatchEvent(
						new CustomEvent('mppps-mobileIsMapDisplayed', {
							detail: {
								id: blockId,
								mobileIsMapDisplayed: true
							}
						})
					)
				}
			})
		})
	}
}
