import { Link } from 'react-router-dom'
import { MERK } from '../data'
import type { Product } from '../data'
import { foto } from '../hulp'
import { useWinkel } from '../winkel/winkelContext'
import Prijs from './Prijs'
import Score from './Score'

/* Eén product in het raster. De productlink opent de detailpagina; de knop voegt direct toe aan het mandje. */
function ProductKaart({ item }: { item: Product }) {
  const { mandje, zetAantal, zetCheckoutOpen } = useWinkel()

  const toevoegen = () => {
    zetAantal(item.id, (mandje[item.id] ?? 0) + 1)
    zetCheckoutOpen(true)
  }

  return (
    <article className="ws-kaart">
      <Link to={`/sandbox/monajewelry/product/${item.id}`}>
        <span className="ws-kaart-foto"><img src={foto(item.foto)} alt={item.naam} loading="lazy" /></span>
        <p className="ws-merk">{MERK}</p>
        <h3>{item.naam}</h3>
        <Score />
        <Prijs item={item} />
      </Link>
      <button type="button" className="ws-kaart-toevoegen" onClick={toevoegen}>
        Add to cart <span aria-hidden="true">→</span>
      </button>
    </article>
  )
}

export default ProductKaart
