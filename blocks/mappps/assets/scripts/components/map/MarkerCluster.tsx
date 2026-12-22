import type { LeafletEvent } from 'leaflet'
import type { ReactNode, RefObject } from 'react'

import MarkerClusterGroup from '../../../../../../src/helpers/scripts/MarkerCluster'
import type { ClusterLike, MarkerClusterInstance, VisibleClusterParent } from '../../../../../../src/types/map'
import Icon from './Icon'

export default function MarkerCluster(markers: ReactNode, size: string, clusterRef: RefObject<MarkerClusterInstance>, haveShadow: boolean, canZoomToMarker: boolean) {
	const clusterIcon = (cluster: ClusterLike) => Icon('cluster', haveShadow, size, cluster, false)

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
