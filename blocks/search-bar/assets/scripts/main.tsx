import { memo, useState } from '@wordpress/element'

import useGlobalState from '../../../../src/helpers/scripts/use-global-state'
import Search, { type SearchResult } from './components/Search'
import type { SearchBarAttributes } from './types'

type MainProps = {
	attributes: SearchBarAttributes
	blockId?: string
}

function Main({ attributes, blockId }: MainProps) {
	const [selectedSearchResult, setSelectedSearchResult] = useState<SearchResult | Record<string, never>>({})
	const [searchValue, setSearchValue] = useState('')
	const [mobileIsMapDisplayed, setMobileIsMapDisplayed] = useState(true)

	useGlobalState(blockId, selectedSearchResult, setSelectedSearchResult, 'selectedSearchResult')
	useGlobalState(blockId, searchValue, setSearchValue, 'searchValue')
	useGlobalState(blockId, mobileIsMapDisplayed, setMobileIsMapDisplayed, 'mobileIsMapDisplayed')

	return (
		<Search
			limitedSearch={attributes.limitedSearch}
			setMobileIsMapDisplayed={setMobileIsMapDisplayed}
			setSearchValue={setSearchValue}
			setSelectedSearchResult={setSelectedSearchResult}
		/>
	)
}

export default memo(Main)
