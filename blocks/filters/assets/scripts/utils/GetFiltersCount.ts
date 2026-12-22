import type { FiltersTerms } from '../../../../../src/types/blocks'

export default function GetFilterCount(filters: FiltersTerms = {}): number {
	return Object.values(filters).reduce((count, { terms }) => count + terms.filter((term) => term.checked).length, 0)
}
