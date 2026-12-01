import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import { SPEL } from '../../Pages/Challenges/data'
import { plaatje } from '../../Pages/Challenges/hulp'
import Inventaris from '../Inventaris/Inventaris'
import { useInventaris } from '../Inventaris/inventarisContext'
import './zijbalk.css'

// sidebar: switch, opties en inventory knop

// zonder naar = nog niet klaar (grijs)
type Optie = { tekst: string; naar?: string; precies?: boolean }

const challengeOpties: Optie[][] = [
  [
    { tekst: 'OVERVIEW', naar: '/challenge/case' },
    { tekst: 'POLICE REPORT', naar: '/challenge/vragen' },
  ],
  [{ tekst: 'PUZZLES', naar: '/challenge/vragen' }, { tekst: 'HINTS' }],
  [{ tekst: 'SCOREBOARD' }],
]

// geen insta/facebook, die moet de speler zelf vinden
const sandboxOpties: Optie[][] = [
  [
    { tekst: 'GOOGLE', naar: '/sandbox', precies: true },
    { tekst: 'IMAGE SEARCH', naar: '/sandbox/images' },
  ],
]

// laatste pagina per kant, voor als je terug switcht
const laatstePlek = {
  challenge: '/challenge/case',
  sandbox: '/sandbox',
}

function Zijbalk({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation()
  const { items } = useInventaris()
  const [inventarisOpen, zetInventarisOpen] = useState(false)
  const [dicht, zetDicht] = useState(() => localStorage.getItem('zijbalk') === 'dicht')
  const inSandbox = pathname.startsWith('/sandbox')
  const opties = inSandbox ? sandboxOpties : challengeOpties

  useEffect(() => {
    if (inSandbox) laatstePlek.sandbox = pathname + search
    else laatstePlek.challenge = pathname + search
  }, [inSandbox, pathname, search])

  // onthoudt in/uitgeschoven
  useEffect(() => {
    localStorage.setItem('zijbalk', dicht ? 'dicht' : 'open')
  }, [dicht])

  return (
    <div className={inSandbox ? 'zb-layout zb-sandbox' : 'zb-layout'}>
      <nav className={dicht ? 'zb zb-dicht' : 'zb'} aria-label="Game menu">
        {/* logo, alleen in de sandbox */}
        {inSandbox && (
          <Link to="/challenge" className="zb-logo" aria-label="Back to the start screen">
            <img src={plaatje('logo.png')} alt="" />
            <span className="zb-logo-tekst">
              <span>{SPEL.naam}</span>
              <strong>{SPEL.ondertitel}</strong>
            </span>
          </Link>
        )}

        {/* in/uitschuiven */}
        <button
          type="button"
          className="zb-uitschuif"
          aria-expanded={!dicht}
          aria-controls="zb-menu"
          aria-label={dicht ? 'Open menu' : 'Close menu'}
          title={dicht ? 'Open menu' : 'Close menu'}
          onClick={() => zetDicht((oud) => !oud)}
        >
          {dicht ? <ChevronRightIcon aria-hidden="true" /> : <ChevronLeftIcon aria-hidden="true" />}
        </button>

        <div id="zb-menu" className="zb-menu">
          {/* challenge / sandbox switch */}
          <div className="zb-switch">
            <Link
              to={laatstePlek.challenge}
              className={inSandbox ? '' : 'zb-switch-aan'}
              aria-current={inSandbox ? undefined : 'true'}
            >
              CHALLENGE
            </Link>
            <Link
              to={laatstePlek.sandbox}
              className={inSandbox ? 'zb-switch-aan' : ''}
              aria-current={inSandbox ? 'true' : undefined}
            >
              SANDBOX
            </Link>
          </div>

          <div className="zb-opties">
            {opties.map((groep, i) => (
              <ul key={i}>
                {groep.map((optie) => (
                  <li key={optie.tekst}>
                    {optie.naar ? (
                      <NavLink to={optie.naar} end={optie.precies}>
                        {optie.tekst}
                      </NavLink>
                    ) : (
                      <span aria-disabled="true" title="Coming soon">
                        {optie.tekst}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="zb-inventory"
          aria-haspopup="dialog"
          aria-label={`Inventory, ${items.length} items`}
          title="Inventory"
          onClick={() => zetInventarisOpen(true)}
        >
          <Inventory2OutlinedIcon aria-hidden="true" />
          <span className="zb-inventory-tekst">INVENTORY</span>
          <span className="zb-teller">{items.length}</span>
        </button>
      </nav>

      <div className="zb-inhoud">{children}</div>

      {inventarisOpen && <Inventaris sluit={() => zetInventarisOpen(false)} />}
    </div>
  )
}

export default Zijbalk
