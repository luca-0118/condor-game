import { createContext, useContext } from 'react'

// iets wat je gevonden hebt
export type BewijsStuk = {
  id: string
  naam: string
  bron: string
  uitleg: string
  plaatje?: string
  // pagina waar het vandaan komt
  link?: string
}

export type Inventaris = {
  items: BewijsStuk[]
  voegToe: (item: BewijsStuk) => void
}

export const InventarisContext = createContext<Inventaris | null>(null)

export function useInventaris() {
  const inventaris = useContext(InventarisContext)
  if (!inventaris) throw new Error('useInventaris werkt alleen binnen <InventarisProvider>')
  return inventaris
}
