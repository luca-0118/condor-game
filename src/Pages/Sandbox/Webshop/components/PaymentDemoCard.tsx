import { euro } from '../hulp'
import type { OrderSummaryItem } from './OrderSummaryCard'

type PaymentDemoCardProps = {
  items: OrderSummaryItem[]
  onClose: () => void
  onViewCart: () => void
}

function PaymentDemoCard({ items, onClose, onViewCart }: PaymentDemoCardProps) {
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

  return (
    <section
      className="ws-checkout-card ws-payment-demo-card"
      role="region"
      aria-labelledby="ws-payment-demo-title"
    >
      <button
        type="button"
        className="ws-sluit"
        onClick={onClose}
        aria-label="Close payment demo"
      >
        ×
      </button>
      <p className="ws-payment-demo-label">NO REAL PAYMENT</p>
      <h2 id="ws-payment-demo-title">PayPal</h2>
      <div className="ws-payment-payee">
        <span>Paying</span>
        <strong>Bertha Cole</strong>
      </div>
      <div className="ws-checkout-total">
        <div>
          <strong>Order total</strong>
          <span>{items.length === 1 ? 'Product purchase' : `${items.length} products`}</span>
        </div>
        <strong>{euro(total)}</strong>
      </div>
      <div className="ws-payment-method">
        <strong>Demo balance</strong>
        <span>Demo card ending in 1234·</span>
      </div>
      <p className="ws-payment-demo-status">
        This is a visual demo. Nothing will be charged or sent.
      </p>
      <button type="button" className="ws-checkout-primary" onClick={onClose}>
        Back to checkout
      </button>
      <button type="button" className="ws-checkout-cancel" onClick={onViewCart}>
        Cancel and return to cart
      </button>
    </section>
  )
}

export default PaymentDemoCard
