import { Button, SelectControl, Spinner } from '@wordpress/components'
import { useEffect } from '@wordpress/element'
import { __ } from '@wordpress/i18n'
import type { FormEvent } from 'react'

import type { LegacyPost, MapppsSetAttributes } from '../../types'
import GetPosts from '../../utils/GetPosts'

type SelectPostsProps = {
	categories: string[]
	defaultValue: string[]
	postType: string
	setAttributes: MapppsSetAttributes
	setQueriedPosts: (posts: LegacyPost[]) => void
	taxonomies: string[]
}

// The posts select is named `posts`
type PostsForm = HTMLFormElement & {
	posts: HTMLSelectElement
}

export default function SelectPosts({ categories, defaultValue, postType, setAttributes, setQueriedPosts, taxonomies }: SelectPostsProps) {
	const { posts, resolved } = GetPosts(postType, taxonomies, categories)

	const hasDefaultValue = defaultValue.length

	const options = resolved ? posts.map((post) => ({ label: `[${post.id}] ${post.title?.raw}`, value: `${post.id}` })) : []
	// Nothing saved yet: preselect every post
	const selectedValues = hasDefaultValue ? defaultValue : options.map(({ value }) => value)

	useEffect(() => {
		if (hasDefaultValue && resolved && posts.length) {
			setQueriedPosts(posts)
		}
	}, [resolved])

	if (resolved) {
		return (
			<>
				{posts.length ? (
					<form
						role="form"
						onSubmit={(e: FormEvent<PostsForm>) => {
							e.preventDefault()

							const selectedPosts = Array.from(e.currentTarget.posts.selectedOptions, (option) => option.value)
							setAttributes({
								selectedPosts
							})
						}}
					>
						<SelectControl multiple defaultValue={selectedValues} label={__('Posts', 'mappps')} name="posts" options={options} />

						<Button type="submit" variant="primary">
							{__('Confirm selection', 'mappps')}
						</Button>
					</form>
				) : (
					__('No posts could be recovered.', 'mappps')
				)}
			</>
		)
	} else {
		return <Spinner />
	}
}
