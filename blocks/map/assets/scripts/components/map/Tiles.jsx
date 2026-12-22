import TileLayers from '../../../../../../src/helpers/scripts/TileLayers'

export default function Tiles({ inEditor, selectedTiles }) {
	return <TileLayers inEditor={inEditor} selectedMapTiles={selectedTiles} />
}
