import { Link } from 'react-router-dom'
import type { MockWebsite } from '../Databases/googleDatabase'
import { getSearchUrl } from '../../../utils/search'
import './wikiMockWebsite.css'

function WikiMockWebsite({ page }: { page: MockWebsite }) {
  const paragraphs = page.content.split(/\\n\\n|\r?\n\r?\n/).filter(Boolean)

  return (
    <div className="wiki-page">
      <header className="wiki-header">
        <Link className="wiki-brand" to="/sandbox" aria-label="Return to search">
          <span className="wiki-brand-mark" aria-hidden="true">O</span>
          <span>
            <strong>Open Knowledge</strong>
            <small>The free reference library</small>
          </span>
        </Link>
        <nav className="wiki-header-links" aria-label="Article actions">
          <a href="#article">Read</a>
          <a href="#sources">Sources</a>
          <Link to={getSearchUrl(page.category)}>Explore</Link>
        </nav>
      </header>

      <div className="wiki-layout">
        <aside className="wiki-sidebar" aria-label="Encyclopedia navigation">
          <p>Navigation</p>
          <Link to="/sandbox">Main page</Link>
          <Link to={getSearchUrl('history')}>Browse topics</Link>
          <Link to={getSearchUrl(page.name)}>Related entries</Link>
          <div className="wiki-sidebar-card">
            <strong>Open Knowledge</strong>
            <span>Independent reference articles</span>
          </div>
        </aside>

        <main className="wiki-content">
          <div className="wiki-breadcrumb">
            <Link to="/sandbox">Encyclopedia</Link>
            <span aria-hidden="true">›</span>
            <span>{page.category}</span>
          </div>

          <article id="article">
            <header className="wiki-article-header">
              <div>
                <h1>{page.headline}</h1>
                <p>From Open Knowledge, the independent reference library</p>
              </div>
              <button type="button" className="wiki-language-button">Languages</button>
            </header>

            <p className="wiki-intro">{page.description}</p>

            <div className="wiki-article-layout">
              <div className="wiki-article-main">
                <nav className="wiki-contents" aria-label="Contents">
                  <strong>Contents</strong>
                  <ol>
                    <li><a href="#overview">Overview</a></li>
                    <li><a href="#details">Details</a></li>
                    <li><a href="#sources">References</a></li>
                  </ol>
                </nav>

                <section id="overview" className="wiki-section">
                  <h2>Overview</h2>
                  <p>{paragraphs[0]}</p>
                </section>
                <section id="details" className="wiki-section">
                  <h2>Details</h2>
                  {paragraphs.slice(1).map((paragraph, index) => (
                    <p key={`${index}-${paragraph.slice(0, 20)}`}>{paragraph}</p>
                  ))}
                  {paragraphs.length < 2 && (
                    <p>{page.name} is one of many subjects covered by the Open Knowledge reference library.</p>
                  )}
                </section>
                <section id="sources" className="wiki-sources">
                  <h2>References</h2>
                  <ol>
                    <li>
                      <span>{page.name} reference notes.</span>
                      <span className="wiki-source-domain"> {page.domain}</span>
                    </li>
                    <li>Open Knowledge editorial overview, accessed for this local archive.</li>
                  </ol>
                </section>
              </div>

              <aside className="wiki-infobox" aria-label={`${page.name} summary`}>
                <h2>{page.name}</h2>
                <div className="wiki-infobox-illustration" aria-hidden="true">
                  <span>{page.name.charAt(0)}</span>
                  <i />
                  <i />
                  <i />
                </div>
                <p>{page.description}</p>
                <dl>
                  <div><dt>Subject</dt><dd>{page.category}</dd></div>
                  <div><dt>Article type</dt><dd>Reference entry</dd></div>
                  <div><dt>Published by</dt><dd>Open Knowledge</dd></div>
                </dl>
                <Link to={getSearchUrl(page.category)}>More on {page.category.toLowerCase()}</Link>
              </aside>
            </div>
          </article>
        </main>
      </div>

      <footer className="wiki-footer">
        <span>Open Knowledge</span>
        <span>Local encyclopedia · {page.domain}</span>
      </footer>
    </div>
  )
}

export default WikiMockWebsite
