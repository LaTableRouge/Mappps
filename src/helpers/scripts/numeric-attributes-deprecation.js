/**
 * Deprecation repairing blocks saved with numeric attributes stored as strings
 * (e.g. `"selectedMaxZoom":"18"`, NumberControl returns strings).
 * WordPress rejects them against `"type": "number"`, falls back to the default and the block fails validation:
 * this entry accepts strings, re-renders the same markup and migrates the values to numbers.
 *
 * @param {Object}   metadata Block metadata (block.json).
 * @param {Function} save     Current save function (markup unchanged).
 * @param {string[]} keys     Numeric attributes to repair.
 * @return {Object} Deprecation entry.
 */
// "18" -> 18, invalid/empty -> attribute default (0 is kept)
const toNumber = (value, fallback) => {
	const number = parseFloat(value)
	return Number.isNaN(number) ? fallback : number
}

export const numericAttributesDeprecation = ({ apiVersion, attributes, supports }, save, keys) => ({
	// Required: WordPress drops the block's apiVersion for deprecations (defaults to v1, which alters the saved markup)
	apiVersion,
	attributes: {
		...attributes,
		...Object.fromEntries(keys.map((key) => [key, { ...attributes[key], type: ['number', 'string'] }]))
	},
	supports,
	save,
	migrate: (blockAttributes) => ({
		...blockAttributes,
		...Object.fromEntries(keys.filter((key) => typeof blockAttributes[key] === 'string').map((key) => [key, toNumber(blockAttributes[key], attributes[key].default)]))
	})
})
