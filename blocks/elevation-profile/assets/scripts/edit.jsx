import { InspectorControls, useBlockProps } from '@wordpress/block-editor'
import { PanelBody, Placeholder, ToggleControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'
import ServerSideRender from '@wordpress/server-side-render'

const EmptyResponse = () => (
	<Placeholder
		instructions={__('No elevation data for this post. Add a path (LineString) with [lng, lat, elevation] coordinates in its "mappps_geojson" field.', 'mappps')}
		label={__('Elevation Profile', 'mappps')}
	/>
)

export default function Edit({ attributes, context, name, setAttributes }) {
	const blockProps = useBlockProps()
	const { showChart, showStats } = attributes
	const postId = context.postId

	return (
		<div {...blockProps}>
			<InspectorControls>
				<PanelBody initialOpen title={__('Render settings', 'mappps')}>
					<ToggleControl
						checked={showStats}
						help={__('Distance, elevation gain/loss and min/max altitude', 'mappps')}
						label={__('Display stats?', 'mappps')}
						onChange={(value) => setAttributes({ showStats: value })}
					/>
					<ToggleControl checked={showChart} label={__('Display elevation chart?', 'mappps')} onChange={(value) => setAttributes({ showChart: value })} />
				</PanelBody>
			</InspectorControls>

			{postId ? <ServerSideRender attributes={attributes} block={name} EmptyResponsePlaceholder={EmptyResponse} urlQueryArgs={{ post_id: postId }} /> : <EmptyResponse />}
		</div>
	)
}
