import { __ } from '@wordpress/i18n'

import type { LegacyPostTerms } from '../../../types'

export default function Terms({ termList }: { termList: LegacyPostTerms }) {
	if (!termList.length) {
		return null
	}

	return (
		<ul className="article__terms-wrapper">
			{termList.map((term, key) =>
				term.categories.map((category, subkey) => (
					<li key={subkey} className={`terms-wrapper__term terms-wrapper__term--${key}`}>
						{}
						<a className="custom-button custom-button__normal" href={category.link} target="_blank" title={__('Open in new tab', 'mappps')}>
							{category.name}
						</a>
					</li>
				))
			)}
		</ul>
	)
}
