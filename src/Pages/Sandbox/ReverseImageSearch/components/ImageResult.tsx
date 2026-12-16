import { Link } from 'react-router-dom'
import type { ImageMatch } from '../imageSimilarity'

function ImageResultCard({ result }: { result: ImageMatch }) {
  const content = (
    <>
      <img src={result.imageUrl} alt={result.title} loading="lazy" />
      <span className="image-result-source">{result.source}</span>
      <span className="image-result-title">{result.title}</span>
    </>
  )

  return (
    <article className="image-result-card">
      {result.href ? (
        <Link
          className="image-result-link"
          to={result.href}
          aria-label={`View ${result.title} at ${result.source}`}
        >
          {content}
        </Link>
      ) : (
        <div className="image-result-link">{content}</div>
      )}
      <span className="image-result-similarity">{result.similarity}% {result.match === 'face' ? 'similar face' : 'visual match'}</span>
    </article>
  )
}

export default ImageResultCard
