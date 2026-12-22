import { useEffect } from '@wordpress/element'

type GlobalStateDetail = {
	id?: string
	[stateName: string]: unknown
}

/**
 * Syncs a piece of local state across the blocks of a same mppps/mappps-blocks instance,
 * through `mppps-${stateName}` document events.
 *
 * - Incoming events with the same `blockId` update the local state.
 * - Every local change is broadcast, then `onChange` runs.
 */
export default function useGlobalState<T>(blockId = '', state: T, setState: (value: T) => void, stateName = '', onChange: () => unknown = () => false): void {
	const eventName = `mppps-${stateName}`

	useEffect(() => {
		const handleEvent = (e: Event) => {
			const details = (e as CustomEvent<GlobalStateDetail | undefined>).detail
			if (!details || details.id !== blockId) {
				return
			}

			setState(details[stateName] as T)
		}

		document.addEventListener(eventName, handleEvent)
		return () => {
			document.removeEventListener(eventName, handleEvent)
		}
	}, [])

	useEffect(() => {
		document.dispatchEvent(
			new CustomEvent(eventName, {
				detail: { id: blockId, [stateName]: state }
			})
		)

		onChange()
	}, [state])
}
