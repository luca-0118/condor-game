import { Navigate, useNavigate } from 'react-router-dom'
import { useMandjeRegels } from '../winkel/useMandjeRegels'
import PaymentDemoCard from '../components/PaymentDemoCard'

function PaymentDemoPagina() {
  const { regels } = useMandjeRegels()
  const navigate = useNavigate()

  if (regels.length === 0) {
    return <Navigate to="/sandbox/monajewelry/cart" replace />
  }

  const items = regels.map(({ item, aantal }) => ({
    id: item.id,
    name: item.naam,
    quantity: aantal,
    unitPrice: item.prijs,
  }))

  return (
    <div className="ws-payment-screen">
      <PaymentDemoCard
        items={items}
        onClose={() => navigate('/sandbox/monajewelry/checkout')}
        onViewCart={() => navigate('/sandbox/monajewelry/cart')}
      />
    </div>
  )
}

export default PaymentDemoPagina
