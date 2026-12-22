export default function Excerpt({ text }: { text?: string }) {
	return text ? <div className="article__excerpt" dangerouslySetInnerHTML={{ __html: text }} /> : null
}
