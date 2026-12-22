import { useBlockProps } from '@wordpress/block-editor'
import type { BlockSaveProps } from '@wordpress/blocks'

import Loader from './components/Loader'
import type { LoaderAttributes } from './types'
import AlterBlockProps from './utils/AlterBlockProps'

export default function Save({ attributes }: BlockSaveProps<LoaderAttributes>) {
	const blockProps = useBlockProps.save()
	const alteredProps = AlterBlockProps(blockProps, attributes)

	return (
		<div {...alteredProps}>
			<Loader />
		</div>
	)
}
