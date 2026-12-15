import { euro } from '../hulp'

export type OrderSummaryItem = {
  id: string
  name: string
  quantity: number
  unitPrice: number
}

type OrderSummaryCardProps = {
  items: OrderSummaryItem[]
  onClose: () => void
  onViewCart: () => void
}

function OrderSummaryCard({ items, onClose, onViewCart }: OrderSummaryCardProps) {
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

  return (
    <section
      className="ws-checkout-card"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ws-checkout-title"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className="ws-sluit"
        onClick={onClose}
        aria-label="Close order summary"
      >
        ×
      </button>
      <p className="ws-checkout-merk">MONA JEWELRY</p>
      <h2 id="ws-checkout-title">Order summary</h2>
      <div className="ws-checkout-total">
        <div>
          <strong>Order total</strong>
          <span>{items.length === 1 ? 'Product purchase' : `${items.length} products`}</span>
        </div>
        <strong>{euro(total)}</strong>
      </div>
      <ul className="ws-checkout-items">
        {items.map((item) => (
          <li key={item.id}>
            <span>{item.name} <span className="ws-checkout-quantity">× {item.quantity}</span></span>
            <strong>{euro(item.unitPrice * item.quantity)}</strong>
          </li>
        ))}
      </ul>
      <p className="ws-checkout-demo">Demo checkout · No payment is processed.</p>
      <button type="button" className="ws-checkout-primary" onClick={onViewCart}>
        View cart
      </button>
      <button type="button" className="ws-checkout-cancel" onClick={onClose}>
        Cancel and return to shop
      </button>
    </section>
  )
}

export default OrderSummaryCard
