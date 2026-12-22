import { useBlockProps } from '@wordpress/block-editor'
import type { BlockSaveProps } from '@wordpress/blocks'

import type { FiltersAttributes } from './types'
import AlterBlockProps from './utils/AlterBlockProps'

export default function Save({ attributes }: BlockSaveProps<FiltersAttributes>) {
	const blockProps = useBlockProps.save()
	const alteredProps = AlterBlockProps(blockProps, attributes)

	return <div {...alteredProps} />
}
