import TileLayers from '../../../../../../src/helpers/scripts/TileLayers'

type TilesProps = {
	inEditor?: boolean
	selectedTiles: string
}

export default function Tiles({ inEditor, selectedTiles }: TilesProps) {
	return <TileLayers inEditor={inEditor} selectedMapTiles={selectedTiles} />
}
