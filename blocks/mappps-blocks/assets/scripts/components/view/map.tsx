import { createRoot } from 'react-dom/client'

import type { MapPost } from '../../../../../../src/types/map'
import Map from '../../../../../map/assets/scripts/main'
import type { MapAttributes } from '../../../../../map/assets/scripts/types'

export default function renderMap(blockId: string, parent: HTMLElement, queriedPosts: MapPost[]): void {
	const mapChildBlock = parent.querySelector<HTMLElement>('.wp-block-mppps-map')
	if (mapChildBlock) {
		// Serialized by the map block save()
		const attributes: MapAttributes = JSON.parse(mapChildBlock.dataset.attributes ?? '{}')

		const root = createRoot(mapChildBlock)
		root.render(<Map attributes={attributes} blockId={blockId} queriedPosts={queriedPosts} />)
	}
}
