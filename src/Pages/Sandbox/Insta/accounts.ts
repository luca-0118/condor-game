// Accounts waarmee je op de nep-Instagram kunt inloggen.
// Account toevoegen = één regel erbij. Gebruikersnaam is niet hoofdlettergevoelig, wachtwoord wel.
export const ACCOUNTS = [
  { gebruikersnaam: 'sofia.vale', wachtwoord: 'Sofia2026!' },
  { gebruikersnaam: 'police', wachtwoord: 'Police2026!' },
]

const SLEUTEL = 'insta-ingelogd'

export function isIngelogd() {
  return sessionStorage.getItem(SLEUTEL) !== null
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
