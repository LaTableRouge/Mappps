import { useCallback, useRef } from '@wordpress/element'

/**
 * Returns a callback ref that calls `onResize` whenever the element is resized.
 * The observer is disconnected when the node changes or unmounts, and `onResize`
 * is always the latest one passed (no stale state in the callback).
 */
export default function useResizeObserver<T extends Element>(onResize: (node: T) => void): (node: T | null) => void {
	const observerRef = useRef<ResizeObserver | null>(null)
	const onResizeRef = useRef(onResize)
	onResizeRef.current = onResize

	return useCallback((node: T | null) => {
		observerRef.current?.disconnect()
		observerRef.current = null

		if (!node) {
			return
		}

		const observer = new ResizeObserver(() => onResizeRef.current(node))
		observer.observe(node)
		observerRef.current = observer
	}, [])
}
