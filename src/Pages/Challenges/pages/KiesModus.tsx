import { useState } from 'react'
import type { FormEvent } from 'react'
import KeuzeTegel from '../components/KeuzeTegel'
import Logo from '../components/Logo'
import StartLayout from '../components/StartLayout'
import TerugKnop from '../components/TerugKnop'
import { useSessie } from '../sessie/sessieContext'

/*
  Na START kies je wat je gaat doen. Vragen en sandbox zijn bewust twee losse onderdelen:
  in een team kan de een de vragen beantwoorden terwijl de ander in de sandbox zoekt.
  Beide starten dezelfde sessie, zodat de timer meteen loopt.
  De sessie staat in App.tsx om allebei heen, dus de timer loopt door als je switcht.
  Met een backend delen teamgenoten de sessie straks via de server.

  Eerst een teamnaam invullen, het leaderboard heeft die nodig.
*/
function KiesModus() {
  const { startSessie, teamNaam, zetTeamNaam, toegangsCode } = useSessie()
  const [invoer, zetInvoer] = useState(teamNaam)
  const [wijzigen, zetWijzigen] = useState(teamNaam === '')

  const opslaan = (e: FormEvent) => {
    e.preventDefault()
    if (invoer.trim() === '') return
    zetTeamNaam(invoer)
    zetWijzigen(false)
  }

  return (
    <StartLayout>
      <Logo groot />
      {wijzigen ? (
        <form className="ch-teamnaam" onSubmit={opslaan}>
          <label htmlFor="teamnaam">TEAM NAME</label>
          <input
            id="teamnaam"
            value={invoer}
            onChange={(e) => zetInvoer(e.target.value)}
            maxLength={40}
            placeholder="Team Red"
            autoComplete="off"
            autoFocus
            required
          />
          <button type="submit" disabled={invoer.trim() === ''}>CONTINUE</button>
          {toegangsCode && <p className="ch-teamnaam-code">ACCESS CODE {toegangsCode}</p>}
        </form>
      ) : (
        <>
          <p className="ch-teamnaam-huidig">
            PLAYING AS <strong>{teamNaam}</strong>
            <button type="button" onClick={() => zetWijzigen(true)}>change</button>
          </p>
          <div className="ch-tegels">
            <KeuzeTegel
              nummer="01"
              icoonNaam="dossier"
              titel="CASE AND QUESTIONS"
              uitleg="Read the case file and answer the questions with your team."
              naar="/challenge/case"
              bijKlik={startSessie}
            />
            <KeuzeTegel
              nummer="02"
              icoonNaam="zoek"
              titel="SANDBOX"
              uitleg="Search social media and websites for clues yourself."
              naar="/sandbox"
              bijKlik={startSessie}
            />
          </div>
        </>
      )}
      <TerugKnop naar="/challenge">Back to menu</TerugKnop>
    </StartLayout>
  )
}

export default KiesModus
