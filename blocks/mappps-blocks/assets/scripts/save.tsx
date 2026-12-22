import { InnerBlocks, useBlockProps } from '@wordpress/block-editor'
import type { BlockSaveProps } from '@wordpress/blocks'

import { sortObject } from '../../../../src/helpers/scripts/functions'
import type { MapppsBlocksAttributes } from './types'
import AlterBlockProps from './utils/AlterBlockProps'

export default function Save({ attributes }: BlockSaveProps<MapppsBlocksAttributes>) {
	const blockProps = useBlockProps.save()

	return (
		<section {...AlterBlockProps(blockProps, attributes)} data-attributes={JSON.stringify(sortObject(attributes))}>
			<div className="responsive-wrapper">
				<InnerBlocks.Content />
			</div>
		</section>
	)
}
