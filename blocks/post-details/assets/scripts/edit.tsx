import '../styles/editor.scss'

import { BlockContextProvider, useBlockProps } from '@wordpress/block-editor'
import { memo, useEffect, useMemo, useState } from '@wordpress/element'

import useInnerBlocks from '../../../../src/helpers/scripts/use-inner-blocks'
import useQueriedPosts from '../../../../src/helpers/scripts/use-queried-posts'
import type { MapppsEditProps } from '../../../../src/types/blocks'
import Controls from './components/Controls'
import Header from './components/post/Header'
import PostTemplateInnerBlocks from './components/PostTemplateInnerBlocks'
import PostTemplatePreview from './components/PostTemplatePreview'
import type { PostDetailsAttributes } from './types'
import AlterBlockProps from './utils/AlterBlockProps'

export default function Edit({ attributes, clientId, context, isSelected, setAttributes }: MapppsEditProps<PostDetailsAttributes>) {
	const blockId = context['mppps/blockId']

	const blockProps = useBlockProps()

	const [activeBlockContextId, setActiveBlockContextId] = useState<number>()
	const posts = useQueriedPosts(blockId)
	const [isExpanded, setIsExpanded] = useState(false)

	const blockContexts = useMemo(
		() =>
			posts.slice(0, 1).map((post) => ({
				postType: post.type,
				postId: post.id
			})),
		[posts]
	)

	const MemorizedPostTemplateBlockPreview = memo(PostTemplatePreview)

	const blocks = useInnerBlocks(clientId)

	useEffect(() => {
		if (!isSelected) {
			setIsExpanded(false)
		}
	}, [isSelected])

	return (
		<div {...AlterBlockProps(blockProps, attributes)} data-expanded={isExpanded}>
			<Controls attributes={attributes} setAttributes={setAttributes} />

			{blockContexts
				&& blockContexts.map((blockContext) => (
					<BlockContextProvider key={blockContext.postId} value={blockContext}>
						<Header isExpanded={isExpanded} setIsExpanded={setIsExpanded} showOpenInNewTab={attributes.showOpenInNewTab} showViewItinerary={attributes.showViewItinerary} />

						{/* Editable block */}
						{blockContext.postId === (activeBlockContextId || blockContexts[0]?.postId) ? <PostTemplateInnerBlocks /> : null}
						{/* Other blocks just for the preview */}
						<MemorizedPostTemplateBlockPreview
							blockContextId={blockContext.postId}
							blocks={blocks}
							isHidden={blockContext.postId === (activeBlockContextId || blockContexts[0]?.postId)}
							setActiveBlockContextId={setActiveBlockContextId}
						/>
					</BlockContextProvider>
				))}
		</div>
	)
}
