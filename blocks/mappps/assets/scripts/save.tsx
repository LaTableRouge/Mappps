import { useBlockProps } from '@wordpress/block-editor'
import type { BlockSaveProps } from '@wordpress/blocks'

import Loader from './components/Loader'
import type { MapppsAttributes } from './types'
import AlterBlockProps from './utils/AlterBlockProps'

export default function Save({ attributes }: BlockSaveProps<MapppsAttributes>) {
	const blockProps = useBlockProps.save()

	return (
		<section {...AlterBlockProps(blockProps, attributes)} data-attributes={JSON.stringify(attributes)}>
			<Loader />
		</section>
	)
}
