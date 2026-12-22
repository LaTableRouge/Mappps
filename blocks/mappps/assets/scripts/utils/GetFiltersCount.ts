import type { LegacyFilters } from '../types'

export default function GetFilterCount(tempFilters: LegacyFilters = {}): number {
	return Object.values(tempFilters).reduce((count, { categories }) => count + categories.filter(({ checked }) => checked).length, 0)
}
