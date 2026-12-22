import type { RefObject } from 'react'

import type { LegacyPost, SelectedLegacyPost } from '../../types'
import { getThumbnail } from '../../utils/GetThumbnail'
import Excerpt from './article/Excerpt'
import Thumbnail from './article/Thumbnail'
import Title from './article/Title'

type ArticleProps = {
	post: LegacyPost
	postRef: RefObject<HTMLElement>
	selectedPost: SelectedLegacyPost
	setFiltersOpen: (isOpen: boolean) => void
	setMobileIsMapDisplayed: (isDisplayed: boolean) => void
	setSelectedPost: (post: SelectedLegacyPost) => void
}

export default function Article({ post, postRef, selectedPost, setFiltersOpen, setMobileIsMapDisplayed, setSelectedPost }: ArticleProps) {
	const title = post.title?.rendered
	const excerpt = post.excerpt?.rendered
	const sticky = post.sticky
	const id = post.id

	const thumbnailInfos = getThumbnail(post, 'thumbnail')

	return (
		<article
			key={id}
			ref={postRef}
			className="articles-wrapper__article"
			data-selected={post === selectedPost}
			data-sticky={sticky}
			onClick={(e) => {
				e.preventDefault()

				if (post !== selectedPost) {
					setSelectedPost(post)

					// Close the filters
					setFiltersOpen(false)

					// Show the map in mobile
					setMobileIsMapDisplayed(true)
				}
			}}
		>
			<Thumbnail alt={thumbnailInfos.alt} height={60} url={thumbnailInfos.url} width={60} />
			<Title text={title} />
			<Excerpt text={excerpt} />
		</article>
	)
}
