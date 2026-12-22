import { useBlockProps } from '@wordpress/block-editor'

import type { MapppsEditProps } from '../../../../src/types/blocks'
import Controls from './components/Controls'
import Main from './main'
import type { SearchBarAttributes } from './types'

export default function Edit({ attributes, context, setAttributes }: MapppsEditProps<SearchBarAttributes>) {
	const blockProps = useBlockProps()
	const blockId = context['mppps/blockId']

	return (
		<div {...blockProps}>
			<Controls attributes={attributes} setAttributes={setAttributes} />
			<Main attributes={attributes} blockId={blockId} />
		</div>
	)
}
