import '../styles/editor.scss'

import { InnerBlocks, store as blockEditorStore, useBlockProps } from '@wordpress/block-editor'
import type { Block, BlockEditProps, TemplateItem } from '@wordpress/blocks'
import { useSelect } from '@wordpress/data'
import { useEffect, useState } from '@wordpress/element'
import type { CSSProperties } from 'react'

import useResizeObserver from '../../../../src/helpers/scripts/use-resize-observer'
import type { MapPost } from '../../../../src/types/map'
import Controls from './components/Controls'
import Wizard from './components/Wizard'
import type { MapppsBlocksAttributes, SharedAttributes } from './types'
import AlterBlockProps from './utils/AlterBlockProps'

const TEMPLATE: TemplateItem[] = [['mppps/loader'], ['mppps/sidebar', {}], ['mppps/map', {}], ['mppps/post-details', {}], ['mppps/filters', {}], ['mppps/mobile-toggles', {}]]

// Stable fallback for useSelect
const NO_INNER_BLOCKS: Block[] = []

export default function Edit({ attributes, clientId, isSelected, setAttributes }: BlockEditProps<MapppsBlocksAttributes>) {
	const blockProps = useBlockProps()

	const [wrapperHeight, setWrapperHeight] = useState(0)
	const [queriedPosts, setQueriedPosts] = useState<MapPost[]>([])
	const [isConfirmed, setIsConfirmed] = useState(false)

	// Get usefull attributes from child blocks
	const innerBlocks = useSelect((select) => select(blockEditorStore).getBlock(clientId)?.innerBlocks ?? NO_INNER_BLOCKS)
	useEffect(() => {
		let innerBlocksAttributes: SharedAttributes = {}
		if (innerBlocks.length) {
			innerBlocks.forEach(({ attributes, name }) => {
				if (name === 'mppps/sidebar' || name === 'mppps/post-details') {
					innerBlocksAttributes = { ...innerBlocksAttributes, ...attributes }
				}
			})
		}

		setAttributes({ sharedAttributes: innerBlocksAttributes })
	}, [innerBlocks])

	// Expose the wrapper height to the styles
	const wrapperRef = useResizeObserver<HTMLDivElement>((node) => setWrapperHeight(node.clientHeight))

	// Set an unique block ID
	useEffect(() => {
		setAttributes({ blockId: clientId })
	}, [clientId])

	let posts: MapPost[] = []
	if (attributes.selectedPosts.length) {
		// Filter and sort posts to maintain the order from selectedPosts
		posts = attributes.selectedPosts.map((postId) => queriedPosts.find((post) => post.id === postId)).filter((post): post is MapPost => post !== undefined)
	}

	useEffect(() => {
		const listViewExpandButton = document.querySelector<HTMLElement>(`.block-editor-list-view-tree tr[data-block="${attributes.blockId}"] .block-editor-list-view__expander`)

		if (posts.length) {
			document.dispatchEvent(
				new CustomEvent('mppps-queried-posts', {
					detail: {
						id: attributes.blockId,
						posts
					}
				})
			)

			// Enable the possibility to toggle between child blocks
			if (listViewExpandButton) {
				listViewExpandButton.removeAttribute('style')
			}
		} else {
			// Disable the possibility to toggle between child blocks
			if (listViewExpandButton) {
				listViewExpandButton.style.pointerEvents = 'none'
			}
		}
	}, [posts])

	// Auto-confirm if there are already selected posts
	useEffect(() => {
		if (isSelected && attributes.selectedPosts.length) {
			setIsConfirmed(true)
		}
	}, [attributes.selectedPosts, isSelected])

	if (attributes.selectedPosts.length) {
		return (
			<section {...AlterBlockProps(blockProps, attributes)}>
				<Controls attributes={attributes} isConfirmed={isConfirmed} setAttributes={setAttributes} setIsConfirmed={setIsConfirmed} setQueriedPosts={setQueriedPosts} />

				<div
					ref={wrapperRef}
					className={`responsive-wrapper in-editor ${isSelected ? ' is-selected' : ''}`}
					data-has-posts={!!queriedPosts.length}
					style={{ '--wrapper-height': `${wrapperHeight}px` } as CSSProperties}
				>
					<InnerBlocks template={TEMPLATE} templateLock="all" />
				</div>
			</section>
		)
	} else {
		return (
			<section {...AlterBlockProps(blockProps, attributes)}>
				<Wizard attributes={attributes} isConfirmed={isConfirmed} setAttributes={setAttributes} setIsConfirmed={setIsConfirmed} setQueriedPosts={setQueriedPosts} />
			</section>
		)
	}
}
