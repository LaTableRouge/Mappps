import { InnerBlocks, useBlockProps } from '@wordpress/block-editor'
import type { BlockSaveProps } from '@wordpress/blocks'

import type { SidebarAttributes } from './types'
import { AlterBlockProps } from './utils/AlterBlockProps'

export default function Save({ attributes }: BlockSaveProps<SidebarAttributes>) {
	const blockProps = useBlockProps.save()
	const modifiedProps = AlterBlockProps(blockProps, attributes)

	return (
		<aside {...modifiedProps}>
			<InnerBlocks.Content />
		</aside>
	)
}
