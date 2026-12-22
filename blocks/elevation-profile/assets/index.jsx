import './styles/style.scss'

import { registerBlockType } from '@wordpress/blocks'

import metadata from '../block.json'
import Edit from './scripts/edit'
import Save from './scripts/save'

registerBlockType(metadata.name, {
	icon: {
		src: (
			<svg height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
				<path d="M3 19h18v1.5H3V19zm0-2.5 5-7 3.5 4 2.5-3 7 6V18l-7-5.9-2.5 3-3.6-4.1L3 18.2v-1.7z" />
			</svg>
		)
	},
	edit: Edit,
	save: Save
})
