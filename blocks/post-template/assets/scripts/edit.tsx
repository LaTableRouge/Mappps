import '../styles/editor.scss'

import { BlockContextProvider, useBlockProps } from '@wordpress/block-editor'
import { memo, useMemo, useState } from '@wordpress/element'

import useInnerBlocks from '../../../../src/helpers/scripts/use-inner-blocks'
import useQueriedPosts from '../../../../src/helpers/scripts/use-queried-posts'
import type { MapppsEditProps } from '../../../../src/types/blocks'
import Controls from './components/Controls'
import PostTemplateInnerBlocks from './components/PostTemplateInnerBlocks'
import PostTemplatePreview from './components/PostTemplatePreview'
import type { PostTemplateAttributes } from './types'
import AlterBlockProps from './utils/AlterBlockProps'

const MemorizedPostTemplateBlockPreview = memo(PostTemplatePreview)

export default function Edit({ attributes, clientId, context, setAttributes }: MapppsEditProps<PostTemplateAttributes>) {
	const blockId = context['mppps/blockId']
	const blockProps = useBlockProps()
	const blocks = useInnerBlocks(clientId)

	const [activeBlockContextId, setActiveBlockContextId] = useState<number>()
	const posts = useQueriedPosts(blockId)

	const blockContexts = useMemo(
		() =>
			posts.slice(0, 2).map((post) => ({
				postType: post.type,
				postId: post.id
			})),
		[posts]
	)

	const activePostId = activeBlockContextId || blockContexts[0]?.postId

	return (
		<nav {...AlterBlockProps(blockProps, attributes)}>
			<Controls attributes={attributes} setAttributes={setAttributes} />

			<ul>
				{blockContexts?.map((blockContext) => (
					<BlockContextProvider key={blockContext.postId} value={blockContext}>
						{blockContext.postId === activePostId && <PostTemplateInnerBlocks />}
						<MemorizedPostTemplateBlockPreview
							blockContextId={blockContext.postId}
							blocks={blocks}
							isHidden={blockContext.postId === activePostId}
							setActiveBlockContextId={setActiveBlockContextId}
						/>
					</BlockContextProvider>
				))}
			</ul>
		</nav>
	)
}
