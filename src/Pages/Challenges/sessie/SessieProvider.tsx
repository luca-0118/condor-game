import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { alleVragen, huidigeCase } from '../data'
import { SessieContext } from './sessieContext'
import type { Sessie } from './sessieContext'
import { startLeaderboard } from '../../../leaderboard/leaderboardClient'
import type { Leaderboard, TeamStand } from '../../../leaderboard/leaderboardClient'
import { CHECK_IN_ELKE, GAME_ID, syncUrl, toegangsCode } from '../../../leaderboard/platform'

/*
  Houdt de sessie van het team bij en geeft die door aan alles wat erbinnen staat.
  Stuurt ook alles naar het leaderboard, zie src/leaderboard.
  Backend later: vervang de useState-waarden door data van de server (ophalen met teamId en
  luisteren naar updates, bijvoorbeeld met een websocket). Stuur in vraagGoed() het antwoord
  naar de server, zodat de score bij alle teamleden tegelijk omhoog gaat.
*/
// sessie opslaan zodat een refresh niet alles reset (anders staat je team weer op 0 op het leaderboard)
const OPSLAG = 'wolfmind-sessie'
type Bewaard = {
  startTijd: number | null
  timerDuur: number
  goed: Record<string, string>
  paginaNummer: number
  // Old sessions stored the current page number as 'hoofdstuk'.
  hoofdstuk?: number
  teamNaam: string
  hintVragen: string[]
}
function laadBewaard(): Partial<Bewaard> {
  try {
    return JSON.parse(sessionStorage.getItem(OPSLAG) ?? '{}') as Partial<Bewaard>
  } catch {
    return {}
  }
}

function SessieProvider({ children }: { children: ReactNode }) {
  const [bewaard] = useState(laadBewaard)
  const [startTijd, zetStartTijd] = useState<number | null>(bewaard.startTijd ?? null)
  const [timerDuur, zetTimerDuur] = useState(bewaard.timerDuur ?? 60*60)
  const [goed, zetGoed] = useState<Record<string, string>>(bewaard.goed ?? {})
  const [paginaNummer, zetPaginaNummer] = useState(bewaard.paginaNummer ?? bewaard.hoofdstuk ?? 1)
  const [teamNaam, zetTeamNaamState] = useState(bewaard.teamNaam ?? '')
  const [hintVragen, zetHintVragen] = useState<string[]>(bewaard.hintVragen ?? [])

  useEffect(() => {
    const data: Bewaard = { startTijd, timerDuur, goed, paginaNummer, teamNaam, hintVragen }
    sessionStorage.setItem(OPSLAG, JSON.stringify(data))
  }, [startTijd, timerDuur, goed, paginaNummer, teamNaam, hintVragen])
  const [leaderboardStatus, zetLeaderboardStatus] = useState<Sessie['leaderboardStatus']>(
    () => (syncUrl() ? 'ok' : 'uit'),
  )

  // Starten doet maar één keer: wie terugkomt op het startscherm reset de timer niet.
  const startSessie = useCallback(() => zetStartTijd((t) => t ?? Date.now()), [])

  const voegTimerTijdToe = useCallback((seconden: number) => {
    const verstrekenSeconden = startTijd === null
      ? 0
      : Math.floor((Date.now() - startTijd) / 1000)
    zetTimerDuur((duur) => Math.max(duur, verstrekenSeconden) + seconden)
  }, [startTijd])

  // We onthouden alleen welke vragen goed zijn. De score rekenen we daaruit uit, zo kan hij nooit dubbel tellen.
  const vraagGoed = useCallback((vraagId: string, antwoord: string) => {
    zetGoed((oud) => (vraagId in oud ? oud : { ...oud, [vraagId]: antwoord }))
  }, [])

  const zetTeamNaam = useCallback((naam: string) => {
    // max 40 tekens, net als het platform
    zetTeamNaamState(naam.trim().slice(0, 40))
  }, [])

  // hint telt 1x per vraag
  const hintGebruikt = useCallback((vraagId: string) => {
    zetHintVragen((oud) => (oud.includes(vraagId) ? oud : [...oud, vraagId]))
  }, [])
  
  // Admin: spring naar de eerste pagina van een hoofdstuk. Eerdere vragen worden goed gezet,
  // en als je teruggaat worden de vragen vanaf dat hoofdstuk weer leeggemaakt.
  const zetHoofdstuk = useCallback((nummer: number) => {
    const doelPagina = huidigeCase.paginas.find((p) => p.hoofdstukNummer === nummer)
    if (!doelPagina) return

    const eerdereVragen = huidigeCase.paginas
      .filter((p) => p.hoofdstukNummer < nummer)
      .flatMap((p) => p.vragen)
    const vragenVanafHoofdstuk = doelPagina.paginaNummer < paginaNummer
      ? huidigeCase.paginas
        .filter((p) => p.hoofdstukNummer >= nummer)
        .flatMap((p) => p.vragen)
      : []

    zetGoed((oud) => {
      const bijgewerkt = { ...oud }

      vragenVanafHoofdstuk.forEach((vraag) => {
        delete bijgewerkt[vraag.id]
      })

      eerdereVragen.forEach((vraag) => {
        if (!(vraag.id in bijgewerkt)) {
          bijgewerkt[vraag.id] = vraag.antwoorden[0] ?? ''
        }
      })

      return bijgewerkt
    })

    zetPaginaNummer(doelPagina.paginaNummer)
  }, [paginaNummer])

  const waarde = useMemo<Sessie>(() => {
    const aantalGoed = Object.keys(goed).length
    const score = alleVragen.filter((v) => v.id in goed).reduce((som, v) => som + v.punten, 0)
    return {
      // Tijdelijke vaste waarden tot de backend sessies uitdeelt
      sessieId: 'lokaal',
      teamId: 'team-1',
      teamNaam,
      zetTeamNaam,
      hints: hintVragen.length,
      hintGebruikt,
      klaar: aantalGoed === alleVragen.length,
      toegangsCode: toegangsCode(),
      leaderboardStatus,
      startTijd,
      timerDuur,
      zetTimerDuur,
      voegTimerTijdToe,
      score,
      voortgang: Math.round((aantalGoed / alleVragen.length) * 100),
      paginaNummer,
      zetPaginaNummer,
      zetHoofdstuk,
      goed,
      startSessie,
      vraagGoed,
    }
  }, [teamNaam, zetTeamNaam, hintVragen, hintGebruikt, leaderboardStatus, startTijd, timerDuur, voegTimerTijdToe, paginaNummer, zetHoofdstuk, goed, startSessie, vraagGoed])

  // leaderboard
  // via een ref leest de client altijd de nieuwste sessie, dan hoeft hij maar 1x te starten
  const laatsteSessie = useRef(waarde)
  useEffect(() => { laatsteSessie.current = waarde }, [waarde])
  const leaderboard = useRef<Leaderboard | null>(null)

  useEffect(() => {
    const url = syncUrl()
    if (!url) return
    const client = startLeaderboard({
      url,
      game: GAME_ID,
      every: CHECK_IN_ELKE,
      state: () => standVoorLeaderboard(laatsteSessie.current),
      onStatus: (ok) => zetLeaderboardStatus(ok ? 'ok' : 'fout'),
    })
    leaderboard.current = client
    return () => {
      client.stop()
      leaderboard.current = null
    }
  }, [])

  // meteen sturen als er iets verandert, niet wachten op de 10 sec
  const aantalGoed = Object.keys(goed).length
  useEffect(() => {
    leaderboard.current?.push()
  }, [teamNaam, startTijd, aantalGoed, hintVragen.length, paginaNummer, timerDuur])

  return <SessieContext.Provider value={waarde}>{children}</SessieContext.Provider>
}

// zet onze sessie om naar wat sync.php wil
// total moet erbij, het bord rekent met solved / total
function standVoorLeaderboard(s: Sessie): TeamStand {
  const total = alleVragen.length
  const solved = Object.keys(s.goed).length
  const verstreken = s.startTijd === null ? 0 : Math.floor((Date.now() - s.startTijd) / 1000)
  const remaining = Math.max(0, s.timerDuur - verstreken)
  const huidigePagina = huidigeCase.paginas.find((pagina) => pagina.paginaNummer === s.paginaNummer)
  const label = s.klaar
    ? 'Case closed'
    : s.startTijd === null
      ? 'Not started'
      : `CH ${huidigePagina?.hoofdstukNummer ?? 1} · ${huidigePagina?.titel ?? huidigeCase.titel}`
  return {
    team: s.teamNaam,
    code: s.toegangsCode,
    step: Math.min(solved + 1, total),
    total,
    label,
    solved,
    hints: s.hints,
    remaining,
    running: s.startTijd !== null && !s.klaar && remaining > 0,
    done: s.klaar,
  }
}

export default SessieProvider
