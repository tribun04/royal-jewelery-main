import { formatPrice } from '../../data/products'
import { useLanguage } from '../../context/LanguageContext'
export default function OrderTotals({ subtotal, shipping, total }) {
  const { t } = useLanguage()
  return <div className="order-totals"><div><span>{t('subtotal')}</span><b>{formatPrice(subtotal)}</b></div><div><span>{t('shipping')}</span><b>{shipping === 0 ? t('free') : formatPrice(shipping)}</b></div><div className="grand-total"><span>{t('total')}</span><b>{formatPrice(total)}</b></div></div>
}
