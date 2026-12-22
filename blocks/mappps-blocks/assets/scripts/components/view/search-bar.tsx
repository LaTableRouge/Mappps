import { createRoot } from 'react-dom/client'

import SearchBar from '../../../../../search-bar/assets/scripts/main'
import type { SearchBarAttributes } from '../../../../../search-bar/assets/scripts/types'

export default function renderSearchBar(blockId: string, parent: HTMLElement): void {
	const searchBarChildBlock = parent.querySelector<HTMLElement>('.wp-block-mppps-searchbar')
	if (searchBarChildBlock) {
		// Serialized by the search bar block save()
		const attributes: SearchBarAttributes = JSON.parse(searchBarChildBlock.dataset.attributes ?? '{}')

		const root = createRoot(searchBarChildBlock)
		root.render(<SearchBar attributes={attributes} blockId={blockId} />)
	}
}
