import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { WinkelContext } from './winkelContext'
import type { Winkel } from './winkelContext'

/* Houdt de gedeelde staat bij en geeft die door aan alles wat erbinnen staat. */
function WinkelProvider({ children }: { children: ReactNode }) {
  const [popupOpen, zetPopup] = useState(false)
  const [checkoutOpen, zetCheckoutOpen] = useState(false)
  const [mandje, zetMandje] = useState<Record<string, number>>({})

  const winkel = useMemo<Winkel>(() => ({
    popupOpen,
    zetPopup,
    checkoutOpen,
    zetCheckoutOpen,
    mandje,
    zetAantal: (id, aantal) => zetMandje((huidig) => {
      const nieuw = { ...huidig }
      if (aantal > 0) nieuw[id] = aantal
      else delete nieuw[id]
      return nieuw
    }),
    leegMandje: () => zetMandje({}),
  }), [popupOpen, checkoutOpen, mandje])

  return <WinkelContext.Provider value={winkel}>{children}</WinkelContext.Provider>
}

export default WinkelProvider
