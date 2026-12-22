import type { BlockEditProps } from '@wordpress/blocks'
import { __experimentalNumberControl as NumberControl } from '@wordpress/components'
import { __ } from '@wordpress/i18n'

import { toNumberAttribute } from '../../../../../../src/helpers/scripts/functions'
import type { LoaderAttributes } from '../../types'

type UnitSpinnerSizeProps = {
	defaultValue: number
	setAttributes: BlockEditProps<LoaderAttributes>['setAttributes']
}

export default function UnitSpinnerSize({ defaultValue, setAttributes }: UnitSpinnerSizeProps) {
	const handleChange = (value?: string) => {
		setAttributes({ selectedSpinnerSize: toNumberAttribute(value) })
	}

	return <NumberControl help={__("The displayed size of the loader's spinner", 'mappps')} label={__('Spinner size', 'mappps')} value={defaultValue} onChange={handleChange} />
}
