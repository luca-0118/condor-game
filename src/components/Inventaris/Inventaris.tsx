import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import CloseIcon from '@mui/icons-material/Close'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import Vergrootglas from '../Vergrootglas/Vergrootglas'
import { useInventaris } from './inventarisContext'
import type { BewijsStuk } from './inventarisContext'
import './inventaris.css'

// component inventaris
function Inventaris({ sluit }: { sluit: () => void }) {
  const { items } = useInventaris()
  const [gekozenId, zetGekozenId] = useState<string | null>(null)
  const [geopend, zetGeopend] = useState(false)
  const sluitKnop = useRef<HTMLButtonElement>(null)
  const gekozen = items.find((item) => item.id === gekozenId)

  const openGroot = () => zetGeopend(true)

  useEffect(() => {
    sluitKnop.current?.focus()
  }, [])

  useEffect(() => {
    const bijToets = (e: KeyboardEvent) => {

      if (e.key !== 'Escape') return
      if (geopend) zetGeopend(false)
      else sluit()
    }
    window.addEventListener('keydown', bijToets)
    return () => window.removeEventListener('keydown', bijToets)
  }, [geopend, sluit])

  return (
    <div className="inv-achtergrond" onClick={sluit}>
      <section
        className="inv"
        role="dialog"
        aria-modal="true"
        aria-labelledby="inv-titel"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="inv-kop">
          <h2 id="inv-titel">INVENTORY</h2>
          <span className="inv-aantal">{items.length} ITEMS</span>
          <button
            ref={sluitKnop}
            type="button"
            className="inv-icoonknop"
            aria-label="Close inventory"
            onClick={sluit}
          >
            <CloseIcon aria-hidden="true" />
          </button>
        </header>

        {items.length === 0 ? (
          <p className="inv-leeg">Nothing found yet. Evidence you find will show up here.</p>
        ) : (
          <div className="inv-inhoud">
            <ul className="inv-lijst">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="inv-item"
                    aria-pressed={item.id === gekozenId}
                    onClick={() => zetGekozenId(item.id)}
                    onDoubleClick={() => {
                      zetGekozenId(item.id)
                      openGroot()
                    }}
                  >
                    <Voorbeeld item={item} />
                    <span>{item.naam}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="inv-details">
              {gekozen ? (
                <>
                  <Voorbeeld item={gekozen} />
                  <h3>{gekozen.naam}</h3>
                  <p className="inv-bron">FOUND: {gekozen.bron}</p>
                  <p>{gekozen.uitleg}</p>
                  <div className="inv-knoppen">
                    <button type="button" className="inv-knop inv-knop-rood" onClick={openGroot}>
                      OPEN
                    </button>
                    {gekozen.link && (
                      <Link to={gekozen.link} className="inv-knop" onClick={sluit}>
                        GO TO SOURCE
                      </Link>
                    )}
                  </div>
                </>
              ) : (
                <p className="inv-hint">Click an item to see what it is.</p>
              )}
            </div>
          </div>
        )}

        {geopend && gekozen && (
          <div className="inv-groot" role="dialog" aria-label={gekozen.naam}>
            <button
              type="button"
              className="inv-icoonknop inv-groot-sluit"
              aria-label="Close"
              onClick={() => zetGeopend(false)}
            >
              <CloseIcon aria-hidden="true" />
            </button>
            {gekozen.plaatje ? (
              // key: elk item opent weer uitgezoomd
              <Vergrootglas key={gekozen.id} src={gekozen.plaatje} alt={gekozen.naam} className="inv-groot-beeld" />
            ) : (
              <div className="inv-groot-tekst">
                <h3>{gekozen.naam}</h3>
                <p>{gekozen.uitleg}</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

// component voorbeeld
function Voorbeeld({ item }: { item: BewijsStuk }) {
  return (
    <span className="inv-voorbeeld">
      {item.plaatje ? <img src={item.plaatje} alt="" /> : <DescriptionOutlinedIcon aria-hidden="true" />}
    </span>
  )
}

export default Inventaris
