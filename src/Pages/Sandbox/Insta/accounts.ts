import { conversations, type Conversation } from './dm-conversations'
import { influencerConversations } from './dm-influencers'

// Nieuwste eerst (datum van de laatste dag in het gesprek). Vastpinnen gebeurt in insta-dm.tsx.
const laatsteDatum = (c: Conversation) => Date.parse(c.days[c.days.length - 1].date)
const opDatum = (lijst: Conversation[]) => [...lijst].sort((a, b) => laatsteDatum(b) - laatsteDatum(a))

// Accounts waarmee je op de nep-Instagram kunt inloggen.
// Account toevoegen = één regel erbij. Gebruikersnaam is niet hoofdlettergevoelig, wachtwoord wel.
// gebruikersnaam moet ook in Instagram.sql (users) staan, anders werkt het eigen profiel niet.
export const ACCOUNTS: { gebruikersnaam: string; naam: string; wachtwoord: string; berichten: Conversation[] }[] = [
  { gebruikersnaam: 'sofia.vale', naam: 'Sofia Vale', wachtwoord: 'Sofia2026!', berichten: opDatum([...conversations, ...influencerConversations]) },
  { gebruikersnaam: 'police', naam: 'Police', wachtwoord: 'Police2026!', berichten: [] },
]

const SLEUTEL = 'insta-ingelogd'

// Het account waarmee je nu bent ingelogd, of undefined.
export function ingelogdAccount() {
  return ACCOUNTS.find((a) => a.gebruikersnaam === sessionStorage.getItem(SLEUTEL))
}

export function isIngelogd() {
  return ingelogdAccount() !== undefined
}

// Geeft true en onthoudt de login (tot het tabblad sluit) als naam + wachtwoord kloppen.
export function logIn(naam: string, wachtwoord: string) {
  const account = ACCOUNTS.find(
    (a) => a.gebruikersnaam.toLowerCase() === naam.trim().toLowerCase() && a.wachtwoord === wachtwoord,
  )
  if (account) sessionStorage.setItem(SLEUTEL, account.gebruikersnaam)
  return account !== undefined
}

export function logUit() {
  sessionStorage.removeItem(SLEUTEL)
}
