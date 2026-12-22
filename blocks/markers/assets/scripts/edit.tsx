import '../styles/editor.scss'

import { store as blockEditorStore, useBlockProps } from '@wordpress/block-editor'
import { useSelect } from '@wordpress/data'

import type { MapppsEditProps } from '../../../../src/types/blocks'
import Controls from './components/Controls'
import type { MarkersAttributes } from './types'

export default function Edit({ attributes, context, setAttributes }: MapppsEditProps<MarkersAttributes>) {
	const blockProps = useBlockProps()
	const blockId = context['mppps/blockId']

	const { hasGeolocation, hasSearch } = useSelect(
		(select) => {
			const returnValues = { hasSearch: false, hasGeolocation: false }

			const parentBlock = select(blockEditorStore).getBlock(blockId ?? '')
			if (!parentBlock || !Object.keys(parentBlock).length) {
				return returnValues
			}

			// The sidebar, search bar and map blocks can all be removed by the user
			const sidebarBlock = parentBlock.innerBlocks.find((block) => block.name === 'mppps/sidebar')
			const searchBarBlock = sidebarBlock?.innerBlocks.find((block) => block.name === 'mppps/searchbar')
			returnValues.hasSearch = Boolean(searchBarBlock && Object.keys(searchBarBlock).length)

			const mapBlock = parentBlock.innerBlocks.find((block) => block.name === 'mppps/map')
			returnValues.hasGeolocation = Boolean(mapBlock?.attributes.isGeolocated)

			return returnValues
		},
		[blockId]
	)

	return (
		<div {...blockProps}>
			<Controls attributes={attributes} hasGeolocation={hasGeolocation} hasSearch={hasSearch} setAttributes={setAttributes} />
		</div>
	)
}
