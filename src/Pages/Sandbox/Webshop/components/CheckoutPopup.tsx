import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMandjeRegels } from '../winkel/useMandjeRegels'
import { useWinkel } from '../winkel/winkelContext'
import OrderSummaryCard from './OrderSummaryCard'

function CheckoutPopup() {
  const { checkoutOpen, zetCheckoutOpen } = useWinkel()
  const { regels } = useMandjeRegels()
  const navigate = useNavigate()
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!checkoutOpen) return
    cardRef.current?.querySelector<HTMLButtonElement>('.ws-sluit')?.focus()
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') zetCheckoutOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [checkoutOpen, zetCheckoutOpen])

  if (!checkoutOpen || regels.length === 0) return null

  const close = () => zetCheckoutOpen(false)
  const viewCart = () => {
    close()
    navigate('/sandbox/monajewelry/cart')
  }
  const items = regels.map(({ item, aantal }) => ({
    id: item.id,
    name: item.naam,
    quantity: aantal,
    unitPrice: item.prijs,
  }))

  return (
    <div className="ws-laag">
      <div className="ws-checkout-backdrop" onClick={close}>
        <div ref={cardRef}>
          <OrderSummaryCard items={items} onClose={close} onViewCart={viewCart} />
        </div>
      </div>
    </div>
  )
}

export default CheckoutPopup
