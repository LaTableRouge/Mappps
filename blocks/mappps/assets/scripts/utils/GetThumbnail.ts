import type { LegacyPost } from '../types'

export type ThumbnailInfos = {
	url?: string
	alt?: string
}

// Featured image of an embedded REST post (`_embed`), in the requested size
export const getThumbnail = (post: LegacyPost, size: string): ThumbnailInfos => {
	const media = post._embedded?.['wp:featuredmedia']?.[0]
	const url = media?.media_details?.sizes?.[size]?.source_url

	return url ? { url, alt: media?.alt_text } : {}
}
