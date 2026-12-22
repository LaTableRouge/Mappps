import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor'
import { Button, Placeholder } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import type { MediaPicture, SetAttributes } from '../../../../../../src/types/blocks'
import type { MarkerIconKey, MarkersAttributes } from '../../types'

type MediaIconProps = {
	attributeKey: MarkerIconKey
	defaultValue: MediaPicture
	setAttributes: SetAttributes<MarkersAttributes>
}

export default function MediaIcon({ attributeKey, defaultValue, setAttributes }: MediaIconProps) {
	// MediaUpload types the selected media as `unknown`
	const handleSelect = (media: unknown) => {
		const picture = media as MediaPicture
		setAttributes({
			[attributeKey]: {
				id: picture.id,
				width: picture.width,
				height: picture.height,
				url: picture.url,
				alt: picture.alt
			}
		})
	}

	const handleRemoveClick = () => {
		setAttributes({ [attributeKey]: {} })
	}

	return (
		<MediaUploadCheck>
			<MediaUpload
				allowedTypes={['image']}
				render={({ open }) => (
					<Placeholder icon="images-alt" instructions={__('Select a picture', 'mappps')} label={__('Icon', 'mappps')}>
						{defaultValue.url && <img alt={defaultValue.alt} src={defaultValue.url} />}
						<Button icon="edit" variant="secondary" onClick={open}>
							{__('Select', 'mappps')}
						</Button>

						{defaultValue.url && (
							<Button icon="dismiss" variant="primary" onClick={handleRemoveClick}>
								{__('Remove picture', 'mappps')}
							</Button>
						)}
					</Placeholder>
				)}
				value={defaultValue.id}
				onSelect={handleSelect}
			/>
		</MediaUploadCheck>
	)
}
