import { store as blockEditorStore } from '@wordpress/block-editor'
import type { Block } from '@wordpress/blocks'
import { useSelect } from '@wordpress/data'

// Editor only: the inner blocks of the given block
export default function useInnerBlocks(clientId: string): Block[] {
	return useSelect((select) => select(blockEditorStore).getBlocks(clientId), [clientId])
}
