import { useState } from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { isIngelogd, logIn } from './accounts'
import links from './assets/liam-jansen.png'
import midden from './assets/emma-de-vries.png'
import rechts from './assets/mila-van-dijk.png'
import rond from './assets/noah-bakker.png'
import './insta-login.css'

const FOOTER = ['About', 'Blog', 'Jobs', 'Help', 'API', 'Privacy', 'Terms', 'Locations', 'Popular', 'Threads']

// Inlogscherm van de nep-Instagram in de sandbox. Niets wordt opgeslagen of verstuurd: inloggen opent gewoon de feed.
function InstaLogin() {
  const navigate = useNavigate()
  // terug naar de pagina die je probeerde te openen (meegegeven door InstaBewaker)
  const van = (useLocation().state as { van?: string } | null)?.van ?? '/sandbox/instagram'
  const [naam, zetNaam] = useState('')
  const [wachtwoord, zetWachtwoord] = useState('')
  const [fout, zetFout] = useState(false)
  const kanInloggen = naam.trim() !== '' && wachtwoord !== ''

  return (
    <div className="insta-login">
      <div className="il-main">
        <section className="il-hero">
          <div className="il-logo" aria-label="Instagram" />
          <h1>
            See everyday moments from your <span className="il-oranje">close</span>{' '}
            <span className="il-roze">friends</span>.
          </h1>
          <div className="il-collage" aria-hidden="true">
            <img className="il-kaart il-links" src={links} alt="" />
            <img className="il-kaart il-rechts" src={rechts} alt="" />
            <img className="il-kaart il-midden" src={midden} alt="" />
            <span className="il-emoji">🔮👀🤯</span>
            <span className="il-hart">❤</span>
            <span className="il-ster">★ ⌄</span>
            <img className="il-rond" src={rond} alt="" />
          </div>
        </section>

        <aside className="il-paneel">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!kanInloggen) return
              if (logIn(naam, wachtwoord)) void navigate(van, { replace: true })
              else zetFout(true)
            }}
          >
            <h2>Log into Instagram</h2>
            <input
              aria-label="Username"
              placeholder="Username"
              value={naam}
              onChange={(e) => zetNaam(e.target.value)}
              autoComplete="off"
            />
            <input
              type="password"
              aria-label="Password"
              placeholder="Password"
              value={wachtwoord}
              onChange={(e) => zetWachtwoord(e.target.value)}
              autoComplete="off"
            />
            <button type="submit" className="il-aanmelden" disabled={!kanInloggen}>
              Log in
            </button>
            {fout && (
              <p className="il-fout" role="alert">
                Sorry, your username or password was incorrect. Please double-check your details.
              </p>
            )}
            <a href="#" className="il-vergeten" onClick={(e) => e.preventDefault()}>
              Forgot password?
            </a>
          </form>
        </aside>
      </div>

      <footer className="il-footer">
        <nav>
          {FOOTER.map((f) => (
            <span key={f}>{f}</span>
          ))}
        </nav>
        <p>English ⌄ &nbsp; © 2026 Instagram</p>
      </footer>
    </div>
  )
}

// Laat de Instagram-pagina's pas zien als je bent ingelogd, anders door naar het inlogscherm.
export function InstaBewaker() {
  const { pathname, search } = useLocation()
  if (isIngelogd()) return <Outlet />
  return <Navigate to="/sandbox/instagram/login" replace state={{ van: pathname + search }} />
}

export default InstaLogin
