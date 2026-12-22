import { InnerBlocks, useBlockProps } from '@wordpress/block-editor'
import type { BlockSaveProps } from '@wordpress/blocks'

import { sortObject } from '../../../../src/helpers/scripts/functions'
import type { MapAttributes } from './types'
import AlterBlockProps from './utils/AlterBlockProps'

export default function Save({ attributes }: BlockSaveProps<MapAttributes>) {
	const blockProps = useBlockProps.save()
	const sortedAttributes = sortObject(attributes)

	return (
		<div {...AlterBlockProps(blockProps, attributes)} data-attributes={JSON.stringify(sortedAttributes)}>
			<InnerBlocks.Content />
		</div>
	)
}
