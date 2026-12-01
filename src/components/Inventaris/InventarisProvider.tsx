import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { plaatje } from '../../Pages/Challenges/hulp'
import { InventarisContext } from './inventarisContext'
import type { BewijsStuk } from './inventarisContext'

// houdt de inventory bij, staat in App zodat hij blijft bij switchen
// toevoegen: const { voegToe } = useInventaris()

const startItems: BewijsStuk[] = [
  {
    id: 'politierapport',
    naam: 'Police report',
    bron: 'Case CR-01',
    uitleg: 'The police report of this case. Everything starts here.',
    plaatje: plaatje('politierapport.webp'),
    link: '/challenge/vragen',
  },
]

function InventarisProvider({ children }: { children: ReactNode }) {
  const [items, zetItems] = useState<BewijsStuk[]>(startItems)

  // geen dubbele items
  const voegToe = useCallback((item: BewijsStuk) => {
    zetItems((oud) => (oud.some((i) => i.id === item.id) ? oud : [...oud, item]))
  }, [])

  const waarde = useMemo(() => ({ items, voegToe }), [items, voegToe])

  return <InventarisContext.Provider value={waarde}>{children}</InventarisContext.Provider>
}

export default InventarisProvider
