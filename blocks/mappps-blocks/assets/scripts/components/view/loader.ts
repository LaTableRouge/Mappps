export default function renderLoader(parent: HTMLElement): void {
	const loaderChildBlock = parent.querySelector<HTMLElement>('.wp-block-mppps-loader')
	if (loaderChildBlock) {
		loaderChildBlock.dataset.hasPosts = 'true'
	}
}
