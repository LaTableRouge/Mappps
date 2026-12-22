import { useBlockProps } from '@wordpress/block-editor'

import type { MapppsEditProps } from '../../../../src/types/blocks'
import Main from './main'
import type { FiltersToggleAttributes } from './types'

export default function Edit({ context }: MapppsEditProps<FiltersToggleAttributes>) {
	const { 'mppps/blockId': blockId } = context

	const blockProps = useBlockProps()

	return (
		<div {...blockProps}>
			<Main blockId={blockId} />
		</div>
	)
}
