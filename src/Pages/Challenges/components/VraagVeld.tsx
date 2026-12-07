import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import type { Vraag } from '../data'
import { isGoed } from '../hulp'
import { useSessie } from '../sessie/sessieContext'

// Datumveld: de streepjes staan er altijd, een cijfer overschrijft het liggende streepje waar de cursor staat.
const MASKER = '__-__-____'
// Voor plakken: '15102026' wordt '15-10-2026'
const alsDatum = (tekst: string) => {
  const c = tekst.replace(/\D/g, '').slice(0, 8)
  let i = 0
  return MASKER.replace(/_/g, () => c[i++] ?? '_')
}

/*
  Eén vraag met invulveld, een check-knop en een hint die je kunt openklappen.
  Is het antwoord goed, dan gaat dat naar de sessie (score en voortgang lopen op) en zit het veld vast.
  Gebruik: <VraagVeld vraag={vraag} nummer={1} />
*/
function VraagVeld({ vraag, nummer }: { vraag: Vraag; nummer: number }) {
  const { goed, vraagGoed, hintGebruikt } = useSessie()
  // Is de vraag al eerder goed beantwoord? Dan begint het veld met dat antwoord uit de sessie.
  const [antwoord, zetAntwoord] = useState(goed[vraag.id] ?? '')
  const [fout, zetFout] = useState(false)
  const [hintOpen, zetHintOpen] = useState(false)
  const opgelost = vraag.id in goed
  const veldId = `vraag-${vraag.id}`
  const veld = useRef<HTMLInputElement>(null)
  // Waar de cursor na het typen moet staan; React zet hem anders naar het einde
  const cursor = useRef<number | null>(null)

  // Datumveld: zonder cijfers is het antwoord leeg, anders bijv. '15-1_-____'
  const zetDatum = (tekst: string) => zetAntwoord(/\d/.test(tekst) ? tekst : '')
  useLayoutEffect(() => {
    if (cursor.current !== null) veld.current?.setSelectionRange(cursor.current, cursor.current)
  }, [antwoord])

  // Datumveld: cijfers, Backspace en Delete zelf afhandelen zodat je overal in het veld normaal kunt typen
  const typDatum = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!vraag.datum || e.ctrlKey || e.metaKey || e.altKey) return
    const el = e.currentTarget
    const tekens = (antwoord || MASKER).split('')
    const start = el.selectionStart ?? 0
    const eind = el.selectionEnd ?? start
    // Geselecteerd stuk eerst leegmaken (de streepjes blijven staan)
    const leegSelectie = () => {
      for (let i = start; i < eind; i++) if (tekens[i] !== '-') tekens[i] = '_'
    }
    let pos = start

    if (/^\d$/.test(e.key)) {
      leegSelectie()
      while (tekens[pos] === '-') pos++
      if (pos >= MASKER.length) return e.preventDefault()
      tekens[pos++] = e.key
      while (tekens[pos] === '-') pos++
    } else if (e.key === 'Backspace') {
      if (start !== eind) leegSelectie()
      else {
        pos--
        while (tekens[pos] === '-') pos--
        if (pos < 0) return e.preventDefault()
        tekens[pos] = '_'
      }
    } else if (e.key === 'Delete') {
      if (start !== eind) leegSelectie()
      else {
        let i = pos
        while (tekens[i] === '-') i++
        if (i < MASKER.length) tekens[i] = '_'
      }
    } else {
      // Letters en andere tekens niet toelaten; pijltjes, Tab en Enter werken gewoon
      if (e.key.length === 1) e.preventDefault()
      return
    }

    e.preventDefault()
    cursor.current = pos
    el.setSelectionRange(pos, pos)
    zetDatum(tekens.join(''))
    zetFout(false)
  }

  const check = (e: FormEvent) => {
    e.preventDefault()
    if (isGoed(antwoord, vraag.antwoorden)) {
      vraagGoed(vraag.id, vraag.datum ? antwoord.replace(/_/g, '') : antwoord.trim())
      zetFout(false)
    } else {
      zetFout(true)
    }
  }

  return (
    <form className="ch-vraag" onSubmit={check}>
      <label htmlFor={veldId}>
        {nummer}. {vraag.vraag}
      </label>
      <div className="ch-vraag-rij">
        <input
          id={veldId}
          ref={veld}
          value={vraag.datum ? antwoord || MASKER : antwoord}
          onChange={(e) => {
            // Bij het datumveld komt hier alleen plakken of een telefoontoetsenbord langs
            if (vraag.datum) {
              cursor.current = null
              zetDatum(alsDatum(e.target.value))
            } else zetAntwoord(e.target.value)
            zetFout(false)
          }}
          onKeyDown={typDatum}
          inputMode={vraag.datum ? 'numeric' : undefined}
          title={vraag.datum ? 'DD-MM-YYYY' : undefined}
          disabled={opgelost}
          autoComplete="off"
          aria-invalid={fout}
          aria-describedby={`${veldId}-melding`}
        />
        <button type="submit" disabled={opgelost || antwoord.trim() === ''}>
          {opgelost ? 'correct' : 'check'}
        </button>
      </div>
      <div className="ch-vraag-onder">
        <button type="button" className="ch-hintknop" onClick={() => {
            // voor het leaderboard
            if (!hintOpen) hintGebruikt(vraag.id)
            zetHintOpen((o) => !o)
          }} aria-expanded={hintOpen}>
          Hint
        </button>
        {hintOpen && <span className="ch-hint">{vraag.hint}</span>}
        {/* aria-live zorgt dat een schermlezer 'goed' of 'fout' voorleest zodra het verschijnt */}
        <span id={`${veldId}-melding`} className="ch-melding" aria-live="polite">
          {opgelost && <span className="ch-goed">+{vraag.punten} points</span>}
          {fout && <span className="ch-fout">Are you sure? Try again.</span>}
        </span>
      </div>
    </form>
  )
}

export default VraagVeld
