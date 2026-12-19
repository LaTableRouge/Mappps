export default function GetFilterCount(tempFilters = {}) {
	return Object.values(tempFilters).reduce((count, { categories }) => count + categories.filter(({ checked }) => checked).length, 0)
}
