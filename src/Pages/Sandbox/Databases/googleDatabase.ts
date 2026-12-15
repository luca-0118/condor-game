import initSqlJs from 'sql.js'
import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import googleSql from './Google.sql?raw'
import googleFillerSitesSql from './GoogleFillerSites.sql?raw'
import googleWikiArticlesSql from './GoogleWikiArticles.sql?raw'

export type GoogleSearchResult = {
  title: string
  /** Name of the website, shown above the result like Google does. */
  siteName: string
  url: string
  domain: string
  displayurl: string
  description: string
}

export type BrowserSite = {
  displayurl: string
  route: string
}

export type MockWebsite = {
  domain: string
  name: string
  displayurl: string
  description: string
  category: string
  headline: string
  content: string
}

type SearchableGoogleSite = GoogleSearchResult & {
  category: string
  headline: string
  content: string
}

const searchResultLimit = 20
const siteImportance: Record<string, number> = {
  'monajewelry.com': 8,
  'instagram.com': 7,
  'facebook.com': 7,
  'google.com': 5,
}

let sqlPromise: ReturnType<typeof initSqlJs> | undefined

function withGoogleDatabase<T>(callback: (database: initSqlJs.Database) => T): Promise<T> {
  sqlPromise ??= initSqlJs({ locateFile: () => sqlWasmUrl })

  return sqlPromise.then((SQL) => {
    const database = new SQL.Database()
    
    try {
      database.run(googleSql)
      database.run(googleFillerSitesSql)
      database.run(googleWikiArticlesSql)
      //stupid way of combining the tables because idk how to do it different now. 
      database.run(`
        CREATE TEMP VIEW googleSearchSites AS
        SELECT id, domain, name, title, url, displayurl, description, category, headline, content FROM sites
        UNION ALL
        SELECT id, domain, name, title, url, displayurl, description, category, headline, content FROM fillerSites
        UNION ALL
        SELECT id, domain, name, title, url, displayurl, description, category, headline, content FROM wikiFillerSites
      `)
      return callback(database)
    } finally {
      database.close()
    }
  })
}

export function searchGoogleSites(query: string): Promise<GoogleSearchResult[]> {
  const normalizedQuery = normalizeSearchText(query)
  const terms = [...new Set(normalizedQuery.split(' ').filter(Boolean))]

  if (terms.length === 0) {
    return Promise.resolve([])
  }

  return withGoogleDatabase((database) => {
    const [result] = database.exec(
      `SELECT COALESCE(title, name), name, url, domain, displayurl, description, category, headline, content
        FROM googleSearchSites`,
    )

    return rankGoogleSearchResults(result?.values ?? [], terms, normalizedQuery)
  })
}

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

//search term value giver lol
function getTermMatchStrength(value: string, term: string): number {
  const words = value.split(' ')
  let best = 0

  words.forEach((word, index) => {
    let strength = 0
    if (word === term) {
      strength = 1
    } else if (word.startsWith(term)) {
      strength = term.length === 1 ? 0.75 : 0.6 + 0.3 * (term.length / word.length)
    } else if (term.length >= 4 && word.includes(term)) {
      strength = 0.3
    }
    if (strength === 0) return

    const position = index === 0 ? 1 : Math.max(0.5, 0.8 - 0.05 * index)
    best = Math.max(best, strength * position)
  })
  return best
}

const withoutProtocol = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '')

function rankGoogleSearchResults(
  rows: unknown[][],
  terms: string[],
  normalizedQuery: string,
): GoogleSearchResult[] {
  const searchableSites = rows.map((row, index): SearchableGoogleSite => {
    const [title, siteName, url, domain, displayurl, description, category, headline, content] = row

    if (
      typeof title !== 'string' ||
      typeof siteName !== 'string' ||
      typeof url !== 'string' ||
      typeof domain !== 'string' ||
      typeof displayurl !== 'string' ||
      (description !== null && typeof description !== 'string') ||
      (category !== null && typeof category !== 'string') ||
      (headline !== null && typeof headline !== 'string') ||
      (content !== null && typeof content !== 'string')
    ) {
      throw new Error(`Google database contains an invalid search result at row ${index + 1}.`)
    }

    return {
      title,
      siteName,
      url,
      domain,
      displayurl,
      description: description ?? '',
      category: category ?? '',
      headline: headline ?? '',
      content: content ?? '',
    }
  })

  //meer search result weighting
  return searchableSites
    .map((site) => {
      const title = normalizeSearchText(site.title)
      const domain = normalizeSearchText(site.domain)
      const fields = [
        { value: title, weight: 30, main: true },
        { value: normalizeSearchText(site.siteName), weight: 24, main: true },
        { value: domain, weight: 24, main: true },
        { value: normalizeSearchText(withoutProtocol(site.displayurl)), weight: 24, main: true },
        { value: normalizeSearchText(site.headline), weight: 8, main: false },
        { value: normalizeSearchText(site.description), weight: 4, main: false },
        { value: normalizeSearchText(site.category), weight: 2, main: false },
        { value: normalizeSearchText(site.content), weight: 1, main: false },
      ]
      const termStrength = (term: string) =>
        Math.max(
          ...fields
            .filter(({ main }) => main || term.length > 2)
            .map(({ value, weight }) => weight * getTermMatchStrength(value, term)),
        )
      const matchedTerms = terms.filter((term) => termStrength(term) > 0)

      if (matchedTerms.length === 0) {
        return undefined
      }

      const relevance = matchedTerms.reduce((score, term) => score + termStrength(term), 0)
      const exactTitleMatch = title === normalizedQuery ? 20 : 0
      const startsWithQuery = title.startsWith(normalizedQuery)
        ? 25
        : domain.startsWith(normalizedQuery)
          ? 20
          : ` ${title}`.includes(` ${normalizedQuery}`)
            ? 10
            : 0
      const coverage = matchedTerms.length / terms.length
      const importance = siteImportance[site.domain.toLocaleLowerCase()] ?? 0

      return {
        result: {
          title: site.title,
          siteName: site.siteName,
          url: site.url,
          domain: site.domain,
          displayurl: site.displayurl,
          description: site.description,
        },
        score: relevance + coverage * 8 + exactTitleMatch + startsWithQuery + importance,
        matchedTerms: matchedTerms.length,
      }
    })
    .filter((rankedSite): rankedSite is NonNullable<typeof rankedSite> => rankedSite !== undefined)
    .sort(
      (first, second) =>
        second.score - first.score ||
        second.matchedTerms - first.matchedTerms ||
        first.result.title.localeCompare(second.result.title),
    )
    .slice(0, searchResultLimit)
    .map(({ result: site }) => site)
}

//voor the fake sites,
export function getFakeWebsiteBySlug(slug: string): Promise<MockWebsite | undefined> {
  return withGoogleDatabase((database) => {
    const [result] = database.exec(
      `SELECT domain, name, displayurl, description, category, headline, content
        FROM googleSearchSites
        WHERE url = ? AND category IS NOT NULL AND headline IS NOT NULL AND content IS NOT NULL
        LIMIT 1`,
        [`/sandbox/web/${slug}`],
    )

    const [domain, name, displayurl, description, category, headline, content] =
      result?.values[0] ?? []
    if (
      typeof domain !== 'string' ||
      typeof name !== 'string' ||
      typeof displayurl !== 'string' ||
      typeof description !== 'string' ||
      typeof category !== 'string' ||
      typeof headline !== 'string' ||
      typeof content !== 'string'
    ) {
      return undefined
    }

    return { domain, name, displayurl, description, category, headline, content }
  })
}

export function findBrowserSiteByDomain(domain: string): Promise<BrowserSite | undefined> {
  const canonicalDomain = domain.toLocaleLowerCase().replace(/^www\./, '')

  return withGoogleDatabase((database) => {
    const [result] = database.exec(
      'SELECT displayurl, url FROM googleSearchSites WHERE lower(domain) = ? AND url IS NOT NULL LIMIT 1',
      [canonicalDomain],
    )

    const [displayurl, route] = result?.values[0] ?? []
    if (typeof displayurl !== 'string' || typeof route !== 'string') {
      return undefined
    }

    return { displayurl, route }
  })
}

export function findBrowserSiteByPath(pathname: string): Promise<BrowserSite | undefined> {
  return withGoogleDatabase((database) => {
    const [result] = database.exec(
      `SELECT displayurl, url
      FROM googleSearchSites
        WHERE url LIKE '/%' AND (? = url OR ? LIKE url || '/%')
        ORDER BY length(url) DESC, id
        LIMIT 1`,
      [pathname, pathname],
    )

    const [displayurl, route] = result?.values[0] ?? []
    if (typeof displayurl !== 'string' || typeof route !== 'string') {
      return undefined
    }

    return { displayurl, route }
  })
}