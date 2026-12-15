import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getFakeWebsiteBySlug, type MockWebsite } from '../Databases/googleDatabase'
import { getSearchUrl } from '../../../utils/search'
import WikiMockWebsite from './WikiMockWebsite'
import './fakeWebsitePage.css'

function MockWebsitePage() {
  const { slug } = useParams()
  const [pageState, setPageState] = useState<{
    slug: string
    page: MockWebsite | undefined
    error: string | null
  }>({ slug: '', page: undefined, error: null })

  useEffect(() => {
    let active = true

    if (slug) {
      getFakeWebsiteBySlug(slug)
        .then((page) => {
          if (active) {
            setPageState({ slug, page, error: null })
          }
        })
        .catch((error: unknown) => {
          console.error('Failed to load the mock website.', error)
          if (active) {
            setPageState({
              slug,
              page: undefined,
              error: 'This page could not be loaded.',
            })
          }
        })
    }

    return () => {
      active = false
    }
  }, [slug])

  if (!slug || pageState.slug !== slug) {
    return <p className="mock-site-status" role="status">Loading page...</p>
  }

  if (pageState.error) {
    return <p className="mock-site-status" role="alert">{pageState.error}</p>
  }

  const page = pageState.page
  if (!page) {
    return (
      <main className="mock-site-status">
        <h1>Page not found</h1>
        <p>This address is not available in the local web index.</p>
        <Link to="/sandbox">Return to search</Link>
      </main>
    )
  }

  if (page.category === 'Encyclopedia') {
    return <WikiMockWebsite page={page} />
  }

  const paragraphs = page.content.split(/\\n\\n|\r?\n\r?\n/).filter(Boolean)

  return (
    <div className="mock-site" data-category={page.category}>
      <header className="mock-site-header">
        <Link className="mock-site-brand" to="/sandbox" aria-label="Return to search">
          <span className="mock-site-brand-mark" aria-hidden="true">
            {page.name.charAt(0)}
          </span>
          <span>{page.name}</span>
        </Link>
        <nav className="mock-site-nav" aria-label={`${page.name} navigation`}>
          <a href="#article">Latest</a>
          <a href="#about">About</a>
        </nav>
      </header>

      <main className="mock-site-main">
        <div className="mock-site-breadcrumb">
          <Link to="/sandbox">Search</Link>
          <span aria-hidden="true">/</span>
          <span>{page.category}</span>
        </div>

        <div className="mock-site-layout">
          <article className="mock-site-article" id="article">
            <p className="mock-site-category">{page.category}</p>
            <h1>{page.headline}</h1>
            <p className="mock-site-intro">{page.description}</p>
            <div className="mock-site-byline">
              <span className="mock-site-avatar" aria-hidden="true">
                {page.name.charAt(0)}
              </span>
              <span>
                <strong>{page.name} editorial desk</strong>
                <span className="mock-site-meta">Independent notes and resources</span>
              </span>
            </div>
            <div className="mock-site-cover" aria-hidden="true">
              <span>{page.category}</span>
              <div className="mock-site-cover-lines">
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="mock-site-copy">
              {paragraphs.map((paragraph, index) => (
                <p key={`${index}-${paragraph.slice(0, 20)}`}>{paragraph}</p>
              ))}
            </div>
            <section className="mock-site-about" id="about">
              <h2>About {page.name}</h2>
              <p>{page.description} Read more stories and guides from our editorial desk.</p>
            </section>
          </article>

          <aside className="mock-site-aside">
            <section className="mock-site-card">
              <p className="mock-site-card-label">Explore more</p>
              <h2>Keep looking around</h2>
              <p>Search the local web for more guides, stories, and community resources.</p>
              <Link to={getSearchUrl(page.category)}>Search {page.category.toLowerCase()}</Link>
            </section>
            <section className="mock-site-card mock-site-card-muted">
              <p className="mock-site-card-label">Site information</p>
              <p>{page.domain}</p>
              <span>Independent reference site</span>
            </section>
          </aside>
        </div>
      </main>

      <footer className="mock-site-footer">
        <span>{page.name}</span>
        <span>Independent publication · About · Contact</span>
      </footer>
    </div>
  )
}

export default MockWebsitePage
