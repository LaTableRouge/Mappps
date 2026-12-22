import '../styles/editor.scss'

import { InnerBlocks, useBlockProps } from '@wordpress/block-editor'
import type { TemplateItem } from '@wordpress/blocks'
import { useEffect, useMemo } from '@wordpress/element'

import useInnerBlocks from '../../../../src/helpers/scripts/use-inner-blocks'
import useQueriedPosts from '../../../../src/helpers/scripts/use-queried-posts'
import type { MapppsEditProps } from '../../../../src/types/blocks'
import type { MapPost } from '../../../../src/types/map'
import Controls from './components/Controls'
import Main from './main'
import type { MapAttributes } from './types'
import AlterBlockProps from './utils/AlterBlockProps'

const TEMPLATE: TemplateItem[] = [['mppps/markers', {}]]

export default function Edit({ attributes, clientId, context, setAttributes }: MapppsEditProps<MapAttributes>) {
	const blockId = context['mppps/blockId']
	const blockProps = useBlockProps()
	// mppps/mappps-blocks only queries posts with coordinates
	const posts = useQueriedPosts<MapPost>(blockId)

	// Get child blocks attributes
	const childBlocks = useInnerBlocks(clientId)
	const childValues = useMemo(() => childBlocks.map(({ attributes, name }) => ({ name, attributes })), [childBlocks])
	useEffect(() => {
		if (childValues.length) {
			// The markers settings live in the (locked) child mppps/markers block
			const markersConfig = childValues.find(({ name }) => name === 'mppps/markers')
			if (markersConfig) {
				setAttributes(markersConfig.attributes as Partial<MapAttributes>)
			}
		}
	}, [childValues])

	if (!posts.length) {
		return null
	}

	return (
		<div {...AlterBlockProps(blockProps, attributes)}>
			<Controls attributes={attributes} setAttributes={setAttributes} />
			<InnerBlocks template={TEMPLATE} templateLock="all" />
			<Main attributes={attributes} blockId={blockId} inEditor={true} queriedPosts={posts} />
		</div>
	)
}
