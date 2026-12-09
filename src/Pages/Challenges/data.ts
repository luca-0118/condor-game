/*
  Alle inhoud van de challenges staat hier: spelnaam, de case en de vragen.
  Wil je een tekst, vraag of antwoord aanpassen? Dan hoef je alleen dit bestand te openen.
  Later kan deze data uit de backend komen. Houd daarom de vorm van de types hieronder aan.
*/

// Naam bovenaan het startscherm en in de balk. In Figma staat het ene scherm op WOLFMIND en het andere op CONDOR,
// dat moet het team nog kiezen. Pas het hier aan en het verandert overal.
export const SPEL = {
  naam: 'OSINT SOCIALMEDIA',
  ondertitel: 'ESCAPE ROOM',
  platform: 'OSINT INVESTIGATION PLATFORM',
  classificatie: 'CLASSIFICATION: FICTIONAL TRAINING EXERCISE',
  disclaimer: 'FICTIONAL SCENARIO. ALL PERSONS, COMPANIES AND PROFILES ARE FICTITIOUS.',
}

// De hoogste score die je in een sessie kunt halen
export const MAX_SCORE = 100

// Eén vraag met een invulveld
export type Vraag = {
  id: string
  vraag: string
  hint: string
  // Alle goede antwoorden. Hoofdletters, spaties en leestekens tellen niet mee bij het nakijken.
  antwoorden: string[]
  // Punten als je hem goed hebt
  punten: number
  // Datumveld: je typt alleen cijfers, de streepjes (DD-MM-YYYY) komen er vanzelf bij
  datum?: boolean
}

// Eén hoofdstuk van een case, met de vragen die erbij horen
export type Hoofdstuk = {
  nummer: number
  code: string
  titel: string
  toonRapport?: boolean
  vragen: Vraag[]
}

export type Case = {
  code: string
  titel: string
  opdracht: string
  hoofdstukken: Hoofdstuk[]
}

export const huidigeCase: Case = {
  code: 'CR-01',
  titel: 'THE HIJACKED INFLUENCER',
  opdracht: "An influencer's account was hacked and used to promote a fraudulent webshop. Map out the entire chain.",
  hoofdstukken: [
    {
      nummer: 1,
      code: 'CR-01',
      titel: 'THE CHOPPED-UP INFLUENCER',
      vragen: [
        {
          id: 'influencer',
          vraag: 'Who is the influencer (full name)?',
          hint: 'Look at the bio, not just the username.',
          antwoorden: ['Sofia Vale'],
          punten: 10,
        },
        {
          // LET OP: nog niet vastgesteld, zie het lijstje open vragen. Dit is een tijdelijk antwoord.
          id: 'webshop',
          vraag: 'Which webshop is the influencer promoting?',
          hint: 'Read the captions of the latest posts.',
          antwoorden: ['Mona Jewelry', 'Mona'],
          punten: 10,
        },
        {
          // LET OP: ook tijdelijk. Het politierapport noemt elektronica, de webshop verkoopt sieraden.
          id: 'product',
          vraag: 'What is being promoted?',
          hint: 'Check the link in the bio and in the posts.',
          antwoorden: ['sieraden', 'jewelry', 'jewellery'],
          punten: 10,
        },
      ]
    },
    {
      nummer: 2,
      code: 'CR-02',
      titel: "Faulty Dm's",
      vragen: [
        {
          id: 'instagram-account',
          vraag: 'Which Instagram account did Sofia receive the suspicious file from?',
          hint: 'Check the account the suspicious file came from.',
          antwoorden: ['NoobMaster69', 'NoobMaster 69', 'Noob Master 69'],
          punten: 10,
        },
        {
          id: 'ontvangstdatum',
          vraag: 'On what date did Sofia receive the file?',
          hint: 'Look for the date in the conversation or the report.',
          antwoorden: ['15-10-2026', '15-10-26', '10-15-2026', '10-15-26'],
          punten: 10,
          datum: true,
        },
        {
          id: 'verdachte-naam',
          vraag: 'What name does the suspect use in the conversation?',
          hint: 'Pay attention to the name mentioned at the end of the conversation.',
          antwoorden: ['Jamie Cole'],
          punten: 10,
        },
        {
          id: 'dreigende-uitspraak',
          vraag: 'What threatening statement does Jamie make when someone threatens to reveal his identity?',
          hint: 'Look in the conversation for the phrase containing "Jamie".',
          antwoorden: [
            'I’m Jamie fucking Cole',
            "I'm Jamie fucking Cole",
            'Jamie fucking Cole',
            'I am Jamie fucking Cole',],
          punten: 10,
        },
      ]
    },
    {
      nummer: 3, 
      code: 'CR-03',
      titel: 'The Hidden Trail',
      toonRapport: false,
      vragen: [
        {
          id: 'PayPal-account',
          vraag: 'What is the PayPal account used for the webshop?',
          hint: 'Check the webshop and the police report.',
          antwoorden: ['Bertha Cole', 'Bertha Cole'],
          punten: 10,
        },
        {
          id: 'Relatie-Bertha-Jamie',
          vraag: 'What is the relationship between Bertha Cole and Jamie Cole?',
          hint: 'check her photos on her facebook profile',
          antwoorden: ['grandma', 'grandmother', 'grand-mother', 'grand mother'],
          punten: 10,
        },
        {
          id: 'Instagram-account-Jamie',
          vraag: 'What is the name of Jamie Cole\'s real Instagram account?',
          hint: 'try using reverse image search on the fotos on Bertha Cole\'s facebook profile',
          antwoorden: [''],
          punten: 10,
        },
      ]
    }
  ],
}

// Alle vragen van de case achter elkaar, handig om de voortgang uit te rekenen
export const alleVragen = huidigeCase.hoofdstukken.flatMap((h) => h.vragen)
