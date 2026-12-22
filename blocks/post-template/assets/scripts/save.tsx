import { InnerBlocks, useBlockProps } from '@wordpress/block-editor'
import type { BlockSaveProps } from '@wordpress/blocks'

import type { PostTemplateAttributes } from './types'
import AlterBlockProps from './utils/AlterBlockProps'

export default function Save({ attributes }: BlockSaveProps<PostTemplateAttributes>) {
	const blockProps = useBlockProps.save()

	return (
		<article {...AlterBlockProps(blockProps, attributes)}>
			<InnerBlocks.Content />
		</article>
	)
}
