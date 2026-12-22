import { memo, useCallback } from '@wordpress/element'
import { __ } from '@wordpress/i18n'
import type { MouseEvent } from 'react'

type HeaderProps = {
	isExpanded: boolean
	setIsExpanded: (value: boolean) => void
	showOpenInNewTab?: boolean
	showViewItinerary?: boolean
}

function Header({ isExpanded, setIsExpanded, showOpenInNewTab = true, showViewItinerary = true }: HeaderProps) {
	const handleExpandClick = useCallback(
		(e: MouseEvent<HTMLButtonElement>) => {
			e.preventDefault()
			setIsExpanded(!isExpanded)
		},
		[isExpanded, setIsExpanded]
	)

	return (
		<div className="header__cta-wrapper">
			<button
				aria-label={isExpanded ? __('Shrink', 'mappps') : __('Expand', 'mappps')}
				className="custom-button custom-button__only-icon cta-wrapper__expand"
				title={isExpanded ? __('Shrink', 'mappps') : __('Expand', 'mappps')}
				onClick={handleExpandClick}
			>
				<span className={isExpanded ? 'icon-mappps-shrink' : 'icon-mappps-enlarge'} />
				<span className="screen-reader-text">{__('Expand/Shrink', 'mappps')}</span>
			</button>

			{showOpenInNewTab && (
				<a className="custom-button custom-button__only-icon cta-wrapper__new-tab" rel="noopener noreferrer" target="_blank" title={__('Open in new tab', 'mappps')}>
					<span className="icon-mappps-new-tab" />
					<span className="screen-reader-text">{__('Open in new tab', 'mappps')}</span>
				</a>
			)}

			{showViewItinerary && (
				<a className="custom-button custom-button__only-icon cta-wrapper__map" rel="noreferrer" target="_blank" title={__('View itinerary', 'mappps')}>
					<span className="icon-mappps-map" />
					<span className="screen-reader-text">{__('View itinerary', 'mappps')}</span>
				</a>
			)}

			<button aria-label={__('Close preview', 'mappps')} className="custom-button custom-button__only-icon cta-wrapper__close" title={__('Close preview', 'mappps')}>
				<span className="icon-mappps-cross" />
				<span className="screen-reader-text">{__('Close preview', 'mappps')}</span>
			</button>
		</div>
	)
}

export default memo(Header)
