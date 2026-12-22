import type { LeafletEvent } from 'leaflet'
import type { ReactNode, RefObject } from 'react'

import MarkerClusterGroup from '../../../../../../src/helpers/scripts/MarkerCluster'
import type { ClusterLike, MarkerClusterInstance, MediaPicture, VisibleClusterParent } from '../../../../../../src/types/map'
import Icon from './Icon'
import IconCustom from './IconCustom'

type MarkerClusterOptions = {
	canZoomToMarker: boolean
	clusterRef: RefObject<MarkerClusterInstance>
	clusterSize: string
	customMarkerClusterIcon: MediaPicture
	markers: ReactNode
	markerShadow: boolean
}

export default function MarkerCluster({ canZoomToMarker, clusterRef, clusterSize: size, customMarkerClusterIcon, markers, markerShadow: haveShadow }: MarkerClusterOptions) {
	const clusterIcon = (cluster: ClusterLike) =>
		Object.keys(customMarkerClusterIcon).length
			? IconCustom({ picture: customMarkerClusterIcon, haveShadow, markerSize: size, type: 'cluster', cluster })
			: Icon('cluster', haveShadow, size, cluster, false)

	return (
		<MarkerClusterGroup
			key={Date.now()}
			ref={clusterRef}
			iconCreateFunction={clusterIcon}
			zoomToBoundsOnClick={canZoomToMarker}
			// `clusterclick` events carry the clicked cluster in `layer`
			onClick={(event: LeafletEvent & { layer?: VisibleClusterParent }) => !canZoomToMarker && event.layer?.spiderfy()}
		>
			{markers}
		</MarkerClusterGroup>
	)
}
