import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { euro } from '../hulp'
import { useMandjeRegels } from '../winkel/useMandjeRegels'
import Pagina from '../components/Pagina'
import Winkelmandje from './Winkelmandje'
function Afrekenen() {
  const { regels, totaal } = useMandjeRegels()
  const navigate = useNavigate()

  const bestellen = (e: FormEvent) => {
    e.preventDefault()
    navigate('/sandbox/monajewelry/payment-demo')
  }

  // Wie hier met een leeg mandje komt, ziet gewoon het lege winkelmandje.
  if (regels.length === 0) return <Winkelmandje />

  return (
    <Pagina kruimel="Checkout">
      <h1>Checkout</h1>
      {/* Velden hebben expres geen name: er wordt niets verstuurd of bewaard. */}
      <form className="ws-afrekenen" onSubmit={bestellen} autoComplete="off">
        <label>Name<input required /></label>
        <label>Email address<input type="email" required /></label>
        <label>Address<input required /></label>
        <label>Postal code and city<input required /></label>
        <fieldset>
          <legend>Payment method</legend>
          <label><input type="radio" name="payment-method" checked readOnly /> PayPal</label>
        </fieldset>
        <p className="ws-totaal">Total <strong>{euro(totaal)}</strong></p>
        <div className="ws-afrekenen-acties">
          <button type="submit" className="ws-knop">Place order</button>
        </div>
      </form>
    </Pagina>
  )
}

export default Afrekenen
