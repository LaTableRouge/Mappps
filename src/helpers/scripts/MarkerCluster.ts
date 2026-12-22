import { createPathComponent, type LeafletContextInterface, type PathProps } from '@react-leaflet/core'
import type { LeafletEventHandlerFn } from 'leaflet'
import type { ReactNode } from 'react'

import type { ClusterIconFactory, MarkerClusterInstance } from '../../types/map'
import { MarkerClusterGroup } from './leaflet.markercluster'

// `on*` props are bound as `cluster*` events (e.g. `onClick` → `clusterclick`), the others are cluster options
export type MarkerClusterProps = PathProps & {
	children?: ReactNode
	iconCreateFunction?: ClusterIconFactory
	zoomToBoundsOnClick?: boolean
	onClick?: LeafletEventHandlerFn
}

function createMarkerCluster({ ...props }: MarkerClusterProps, context: LeafletContextInterface) {
	const clusterProps: Record<string, unknown> = {}
	const clusterEvents: Record<string, LeafletEventHandlerFn> = {}

	// Splitting props and events to different objects
	Object.entries(props).forEach(([propName, prop]) => (propName.startsWith('on') ? (clusterEvents[propName] = prop as LeafletEventHandlerFn) : (clusterProps[propName] = prop)))

	// Create a new instance for each component
	const instance: MarkerClusterInstance = new MarkerClusterGroup(clusterProps)

	// Initializing event listeners
	Object.entries(clusterEvents).forEach(([eventAsProp, callback]) => {
		const clusterEvent = `cluster${eventAsProp.substring(2).toLowerCase()}`
		instance.on(clusterEvent, callback)
	})

	return {
		instance,
		context: {
			...context,
			layerContainer: instance
		}
	}
}

const MarkerCluster = createPathComponent<MarkerClusterInstance, MarkerClusterProps>(createMarkerCluster)

export default MarkerCluster
