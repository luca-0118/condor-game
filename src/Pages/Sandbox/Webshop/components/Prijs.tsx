import type { Product } from '../data'
import { euro } from '../hulp'

/* Toont direct de verkoopprijs en de oorspronkelijke prijs. */
function Prijs({ item }: { item: Product }) {
  return <p className="ws-prijs">{euro(item.prijs)} <s>{euro(item.oudePrijs)}</s></p>
}

export default Prijs
