// Types for the vendored Leaflet.markercluster build (plain JS, see README.md)
import type { FeatureGroup } from 'leaflet'

import type { MarkerClusterInstance } from '../../../types/map'

export declare const MarkerClusterGroup: new (options?: Record<string, unknown>) => MarkerClusterInstance & FeatureGroup

export declare const MarkerCluster: unknown
