export default function Title({ text = '' }: { text?: string }) {
	return <div className="article__title" dangerouslySetInnerHTML={{ __html: text }} />
}
