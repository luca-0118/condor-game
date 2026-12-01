import { createContext, useContext } from 'react'

// context inventaris
export type BewijsStuk = {
  id: string
  naam: string
  bron: string
  uitleg: string
  plaatje?: string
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
