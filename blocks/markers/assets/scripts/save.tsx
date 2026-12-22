import { useBlockProps } from '@wordpress/block-editor'
import type { BlockSaveProps } from '@wordpress/blocks'

import { sortObject } from '../../../../src/helpers/scripts/functions'
import type { MarkersAttributes } from './types'

export default function Save({ attributes }: BlockSaveProps<MarkersAttributes>) {
	const blockProps = useBlockProps.save()

	return <div {...blockProps} data-attributes={JSON.stringify(sortObject(attributes))} />
}
