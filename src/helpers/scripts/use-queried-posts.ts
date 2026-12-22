import { useEffect, useState } from '@wordpress/element'

import type { QueriedPost } from '../../types/blocks'

/**
 * Editor only: the posts queried by the parent mppps/mappps-blocks (`mppps-queried-posts` event).
 * `T` narrows the posts type, e.g. `MapPost` (the parent only queries posts with coordinates).
 */
export default function useQueriedPosts<T extends QueriedPost = QueriedPost>(blockId?: string): T[] {
	const [posts, setPosts] = useState<T[]>([])

	useEffect(() => {
		const handleQueriedPosts = (e: DocumentEventMap['mppps-queried-posts']) => {
			if (e.detail.id === blockId) {
				setPosts(e.detail.posts as T[])
			}
		}

		document.addEventListener('mppps-queried-posts', handleQueriedPosts)
		return () => {
			document.removeEventListener('mppps-queried-posts', handleQueriedPosts)
		}
	}, [blockId])

	return posts
}
