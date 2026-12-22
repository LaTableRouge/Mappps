import { createRoot } from 'react-dom/client'

import type { QueriedPost } from '../../../../../../src/types/blocks'
import Filters from '../../../../../filters/assets/scripts/main'
import type { MapppsBlocksAttributes } from '../../types'

export default function renderFilters(blockId: string, parent: HTMLElement, queriedPosts: QueriedPost[], parentAttributes: MapppsBlocksAttributes): void {
	const filtersChildBlock = parent.querySelector('.wp-block-mppps-filters')
	if (filtersChildBlock) {
		const root = createRoot(filtersChildBlock)
		root.render(<Filters blockId={blockId} filtersTerms={parentAttributes.filtersTerms} queriedPosts={queriedPosts} />)
	}
}
