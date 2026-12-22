import { Minus, Plus, Trash2 } from 'lucide-react'
import { formatPrice } from '../../data/products'

export default function CartLine({ item, onQuantity, onRemove }) {
  const configuration = item.configuration
  return <div className="cart-line">
    <img src={item.image} alt={item.name} />
    <div className="cart-line-main">
      <b>{item.name}</b>
      <span>{item.material || item.category}</span>
      {configuration && <small className="cart-configuration">
        {configuration.chainLength} · {configuration.material} · {configuration.pendant}
        {configuration.designNote ? ` · ${configuration.designNote}` : ''}
        {configuration.designReference ? ` · Model: ${configuration.designReference}` : ''}
      </small>}
      <strong>{formatPrice(item.price)}</strong>
      <div className="quantity-stepper">
        <button onClick={() => onQuantity(item.quantity - 1)} aria-label="Zvogëlo"><Minus size={13} /></button>
        <span>{item.quantity}</span>
        <button onClick={() => onQuantity(item.quantity + 1)} aria-label="Rrit"><Plus size={13} /></button>
      </div>
    </div>
    <button className="remove-line" onClick={onRemove} aria-label="Fshi produktin"><Trash2 size={16} /></button>
  </div>
}
