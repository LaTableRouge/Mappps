import '../styles/editor.scss'

import { useBlockProps } from '@wordpress/block-editor'

import useQueriedPosts from '../../../../src/helpers/scripts/use-queried-posts'
import type { MapppsEditProps } from '../../../../src/types/blocks'
import Controls from './components/Controls'
import Main from './main'
import type { FiltersAttributes } from './types'
import AlterBlockProps from './utils/AlterBlockProps'

export default function Edit({ attributes, context, setAttributes }: MapppsEditProps<FiltersAttributes>) {
	const { 'mppps/blockId': blockId, 'mppps/filtersTerms': filtersTerms } = context

	const blockProps = useBlockProps()
	const alteredProps = AlterBlockProps(blockProps, attributes)
	const posts = useQueriedPosts(blockId)

	return (
		<div {...alteredProps}>
			<Controls attributes={attributes} setAttributes={setAttributes} />
			<Main blockId={blockId} filtersTerms={filtersTerms} queriedPosts={posts} />
		</div>
	)
}
