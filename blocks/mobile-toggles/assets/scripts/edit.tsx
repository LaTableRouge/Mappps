import '../styles/editor.scss'

import { store as blockEditorStore, useBlockProps } from '@wordpress/block-editor'
import { useSelect } from '@wordpress/data'

import type { MapppsEditProps } from '../../../../src/types/blocks'
import Main from './main'
import type { MobileTogglesAttributes } from './types'

export default function Edit({ context }: MapppsEditProps<MobileTogglesAttributes>) {
	const blockId = context['mppps/blockId']
	const blockProps = useBlockProps()

	const { hasFilters, hasSidebar } = useSelect(
		(select) => {
			const parentBlock = select(blockEditorStore).getBlock(blockId ?? '')

			if (!parentBlock || !Object.keys(parentBlock).length) {
				return { hasSidebar: false, hasFilters: false }
			}

			const sidebarBlock = parentBlock.innerBlocks.find((block) => block.name === 'mppps/sidebar')
			const filtersBlock = parentBlock.innerBlocks.find((block) => block.name === 'mppps/filters')

			return {
				hasSidebar: Boolean(sidebarBlock && Object.keys(sidebarBlock).length),
				hasFilters: Boolean(filtersBlock && Object.keys(filtersBlock).length)
			}
		},
		[blockId]
	)

	return (
		<div {...blockProps}>
			<Main blockId={blockId} hasFilters={hasFilters} hasSidebar={hasSidebar} />
		</div>
	)
}
