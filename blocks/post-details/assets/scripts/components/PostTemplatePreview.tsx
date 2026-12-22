import { __experimentalUseBlockPreview as useBlockPreview } from '@wordpress/block-editor'
import type { Block } from '@wordpress/blocks'
import { useCallback } from '@wordpress/element'

type PostTemplatePreviewProps = {
	blockContextId: number
	blocks: Block[]
	isHidden: boolean
	setActiveBlockContextId: (id: number) => void
}

export default function PostTemplatePreview({ blockContextId, blocks, isHidden, setActiveBlockContextId }: PostTemplatePreviewProps) {
	const blockPreviewProps = useBlockPreview({
		blocks,
		props: {
			className: 'post-details__record'
		}
	})

	const handleClick = useCallback(() => {
		setActiveBlockContextId(blockContextId)
	}, [blockContextId, setActiveBlockContextId])

	return <div {...blockPreviewProps} role="button" style={{ display: isHidden ? 'none' : undefined }} tabIndex={0} onClick={handleClick} onKeyPress={handleClick} />
}
