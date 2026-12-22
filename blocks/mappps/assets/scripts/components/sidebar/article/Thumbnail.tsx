type ThumbnailProps = {
	alt?: string
	height: number
	url?: string
	width: number
}

export default function Thumbnail({ alt, height, url, width }: ThumbnailProps) {
	if (!url) {
		return null
	}

	return (
		<div className="article__picture-wrapper">
			<img alt={alt} height={height} src={url} width={width}></img>
		</div>
	)
}
