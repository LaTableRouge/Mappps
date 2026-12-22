import { __ } from '@wordpress/i18n'

import SettingsLayout from './components/settings-layout'

export default function SettingsPage() {
	const args = window.mappps_admin_args || {}

	return (
		<SettingsLayout>
			<main className="settings-page__main" id="mappps-settings">
				<h2>{__('Getting Started with the Mappps Plugin', 'mappps')}</h2>
				<p>
					{__(
						'Welcome to the comprehensive guide on how to get started with our Mappps Plugin. This plugin allows you to display maps with markers based on the latitude and longitude provided in your posts. Follow the steps below to set up and utilize the plugin effectively.',
						'mappps'
					)}
				</p>

				<details>
					<summary>{__('Table of Contents', 'mappps')}</summary>
					<nav>
						<menu>
							<li>
								<a href="#creating-posts-with-location-data">{__('Creating Posts with Location Data', 'mappps')}</a>
							</li>
							<li>
								<a href="#shapes-and-paths">{__('Shapes, paths and multiple markers (GeoJSON)', 'mappps')}</a>
							</li>
							<li>
								<a href="#displaying-the-map">{__('Displaying the Map', 'mappps')}</a>
							</li>
							<li>
								<a href="#individual-marker-pictures">{__('Individual Marker Pictures', 'mappps')}</a>
							</li>
							<li>
								<a href="#map-layers">{__('Map layers', 'mappps')}</a>
							</li>
							<li>
								<a href="#troubleshooting">{__('Troubleshooting', 'mappps')}</a>
							</li>
							<li>
								<a href="#qa">{__('Q&A', 'mappps')}</a>
							</li>
						</menu>
					</nav>
				</details>

				<h3 id="creating-posts-with-location-data">{__('Creating Posts with Location Data', 'mappps')}</h3>
				<p>{__('To display markers on the map, you need to add latitude and longitude custom fields to your posts. Follow these steps:', 'mappps')}</p>
				<ol>
					<li>
						<strong>{__('Add a New Post:', 'mappps')}</strong> {__('Go to "Posts" > "Add New".', 'mappps')}
					</li>
					<li>
						<strong>{__('Enter Post Details:', 'mappps')}</strong> {__('Fill in the title, excerpt, category, tags and picture.', 'mappps')}
					</li>
					<li>
						<strong>{__('Add Custom Fields:', 'mappps')}</strong>
						<ol>
							<li>{__('Scroll down to the "Custom Fields" section.', 'mappps')}</li>
							<li>
								{__(
									'If the "Custom Fields" section is not visible, enable it by clicking on "Screen Options" at the top right of the screen (the three dots) and go to "Preferences" then check "Custom Fields".',
									'mappps'
								)}
							</li>
							<li>
								{__('Click on "Add Custom Field".', 'mappps')}{' '}
								{__('In the "Name" field, enter or select "lat" or "mappps_lat" and in the "Value" field, enter the latitude coordinate.', 'mappps')}
							</li>
							<li>{__('Repeat the above step for the "lng" or "mappps_lng" field.', 'mappps')}</li>
						</ol>
					</li>
					<li>
						<strong>{__('Publish the Post:', 'mappps')}</strong> {__('Once all details are filled in, click on "Publish".', 'mappps')}
					</li>
				</ol>

				<h4 id="shapes-and-paths">{__('Shapes, paths and multiple markers (GeoJSON)', 'mappps')}</h4>
				<p>
					{__(
						'To display polygons, circles, paths (e.g. hiking trails) or several markers for a post, add a custom field named "mappps_geojson" (or an ACF/SCF "Textarea" field with the same name and "New Lines" set to "No Formatting") and paste GeoJSON data as its value.',
						'mappps'
					)}
				</p>
				<ul>
					<li>
						<strong>{__('GeoJSON only:', 'mappps')}</strong>{' '}
						{__('The value must be a GeoJSON "FeatureCollection", "Feature" or geometry. Invalid JSON or any other format is emptied when the post is saved.', 'mappps')}
					</li>
					<li>
						<strong>{__('Other formats:', 'mappps')}</strong>{' '}
						{__('GPX, KML or CSV files must be converted first, for example on geojson.io. GeoJSON exports from hiking apps can be pasted as-is.', 'mappps')}
					</li>
					<li>
						<strong>{__('Coordinates order:', 'mappps')}</strong>{' '}
						{__('GeoJSON uses [longitude, latitude], the reverse of the "lat"/"lng" fields. An optional 3rd value is the elevation in meters.', 'mappps')}
					</li>
					<li>
						<strong>{__('Rendering:', 'mappps')}</strong>{' '}
						{__(
							'"Point" features are displayed as markers, or as circles when a "radius" property (in meters) is set. "LineString"/"MultiLineString" features are displayed as paths and "Polygon"/"MultiPolygon" features as areas. A marker is added automatically at the start and end of each path (only one when both are at the exact same position).',
							'mappps'
						)}
					</li>
					<li>
						<strong>{__('Styles:', 'mappps')}</strong>{' '}
						{__(
							'Optional feature properties: "color", "weight", "opacity", "fillColor", "fillOpacity" and "dashArray". Other properties are ignored. Without colors, the marker color is used.',
							'mappps'
						)}
					</li>
					<li>
						<strong>{__('Elevation:', 'mappps')}</strong>{' '}
						{__(
							'Paths with elevation can display their stats and elevation chart: add the "Elevation Profile" block inside the "Post Details" or "Post Template" blocks.',
							'mappps'
						)}
					</li>
					<li>
						<strong>{__('With "lat"/"lng":', 'mappps')}</strong>{' '}
						{__('Both can be combined. A path start/end marker is not added when a marker already exists at the exact same position.', 'mappps')}
					</li>
				</ul>
				<p>{__('Example: a 500 m red circle and a marker.', 'mappps')}</p>
				<pre className="settings-page__code">
					<code>
						{
							'{"type":"FeatureCollection","features":[{"type":"Feature","properties":{"radius":500,"color":"#e63946"},"geometry":{"type":"Point","coordinates":[2.3522,48.8566]}},{"type":"Feature","properties":{},"geometry":{"type":"Point","coordinates":[2.2945,48.8584]}}]}'
						}
					</code>
				</pre>

				<h3 id="displaying-the-map">{__('Displaying the Map', 'mappps')}</h3>
				<p>{__('To display the map on your site, you can use the provided Gutenberg block.', 'mappps')}</p>

				<h4 id="individual-marker-pictures">{__('Individual Marker Pictures', 'mappps')}</h4>
				<p>
					{__(
						'For the "Mappps (blocks)" block, you can set individual marker pictures for each post. This feature allows each marker to display a unique image instead of using the global marker settings.',
						'mappps'
					)}
				</p>
				<ol>
					<li>
						<strong>{__('Add Custom Fields:', 'mappps')}</strong> {__('In your post editor, scroll down to the "Custom Fields" section and add a new custom field.', 'mappps')}
					</li>
					<li>
						<strong>{__('Set Field Name:', 'mappps')}</strong> {__('Use "mappps_marker" as the field name (this is the exact name required).', 'mappps')}
					</li>
					<li>
						<strong>{__('Set Field Value:', 'mappps')}</strong> {__('Select the image you want to use as the marker picture in the media library.', 'mappps')}
					</li>
					<li>
						<strong>{__('Enable Individual Pictures:', 'mappps')}</strong>{' '}
						{__(
							'In the "Mappps (blocks)" block, select the "Markers" block and in the "Marker settings" section, toggle "Individual marker pictures" to enable this feature.',
							'mappps'
						)}
					</li>
				</ol>

				<h4>{__('Using Gutenberg Block', 'mappps')}</h4>
				<ol>
					<li>
						<strong>{__('Edit Page/Post:', 'mappps')}</strong> {__('Open the page or post where you want to add the map.', 'mappps')}
					</li>
					<li>
						<strong>{__('Add Block:', 'mappps')}</strong> {__('Click the "+" icon to add a new block and search for "Mappps" or "Mappps (blocks)".', 'mappps')}
					</li>
					<li>
						<strong>{__('Configure Block:', 'mappps')}</strong> {__('Select the block and configure any additional settings if necessary.', 'mappps')}
					</li>
					<li>
						<strong>{__('Publish/Update:', 'mappps')}</strong> {__('Save your changes.', 'mappps')}
					</li>
				</ol>

				<h3 id="map-layers">{__('Map layers', 'mappps')}</h3>
				<p>
					{__(
						'The tile layers available in the "Map tiles" setting of the blocks are managed on a dedicated page: edit a layer to add your API key, delete the ones you do not need, or add layers from any provider.',
						'mappps'
					)}{' '}
					{args.map_layers_url && <a href={args.map_layers_url}>{__('Manage map layers', 'mappps')}</a>}
				</p>

				<h3 id="troubleshooting">{__('Troubleshooting', 'mappps')}</h3>
				<p>{__('If the map does not display correctly, consider the following:', 'mappps')}</p>
				<ul>
					<li>
						<strong>{__('Check Custom Fields:', 'mappps')}</strong> {__('Ensure that the latitude and longitude fields are correctly added to your posts.', 'mappps')}
					</li>
					<li>
						<strong>{__('Block:', 'mappps')}</strong> {__('Verify that the block is correctly added to your page or post.', 'mappps')}
					</li>
					<li>
						<strong>{__('Multiple blocks:', 'mappps')}</strong>{' '}
						{__('"Mappps" and "Mappps (blocks)" cannot coexist on the same page. Consider choosing one or the other.', 'mappps')}
					</li>
				</ul>

				<h3 id="qa">{__('Q&A', 'mappps')}</h3>
				<h4>{__('Advanced Custom Field (ACF/SCF) compatibility', 'mappps')}</h4>
				<p>
					{__("In order to make the plugin work with ACF (or SCF), you'll need to create new fields for your desired post types.", 'mappps')}
					<br />
					{__('Go to "Field groups" and add a new one:', 'mappps')}
					<br />
					{__('Then add a new "Field" with the type "Text" and use "mappps_lat" as field name.', 'mappps')}
					<br />
					{__('Add another one and name it "mappps_lng".', 'mappps')}
					<br />
					{__('It is also possible to add a new field for the marker picture, name it "mappps_marker".', 'mappps')}
					<br />
					{__('For shapes and paths, add a "Textarea" field named "mappps_geojson" and set its "New Lines" setting to "No Formatting".', 'mappps')}
					<br />
					{__('In the "Settings" below, go to the "Group Settings" tab and check "Show in REST API".', 'mappps')}
				</p>

				<h4>{__('Can I display polygons, circles, paths or multiple markers for a post?', 'mappps')}</h4>
				<p>
					{__('Yes, with the "mappps_geojson" custom field.', 'mappps')} <a href="#shapes-and-paths">{__('See "Shapes, paths and multiple markers (GeoJSON)".', 'mappps')}</a>
				</p>

				<h4>{__('Can I customize the markers on the map?', 'mappps')}</h4>
				<p>{__('Yes, you can customize the marker color and size inside the "Block settings" > "Render settings".', 'mappps')}</p>

				<h4>{__('What if I have multiple posts with the same location?', 'mappps')}</h4>
				<p>{__('The plugin support the clustering for the markers, you can disable it but then the map will display overlapping markers.', 'mappps')}</p>

				<h4>{__('Can I put multiple "Mappps" blocks in the same page?', 'mappps')}</h4>
				<p>{__('Yes.', 'mappps')}</p>

				<h4>{__('Can I put "Mappps" and "Mappps (blocks)" blocks in the same page?', 'mappps')}</h4>
				<p>{__('Yes.', 'mappps')}</p>

				<h4>{__('Known bug', 'mappps')}</h4>
				<p>
					{__('Leaflet is not compatible with Gridjs somehow Gridjs and Leaflet both uses the property "window.L".', 'mappps')}
					{__("Depending on which library is called first, the other takes priority and the first one don't work.", 'mappps')}
				</p>

				<br />

				<p>
					{__(
						'We hope this guide helps you get started with the Mappps Plugin. Should you have any questions or need further assistance, please use the issue section in the Github.',
						'mappps'
					)}{' '}
					<a href="https://github.com/LaTableRouge/Mappps/issues">{__('Submit an issue', 'mappps')}</a>
				</p>
			</main>
		</SettingsLayout>
	)
}
