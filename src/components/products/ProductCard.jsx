import { Heart, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories, formatPrice } from '../../data/products'
import { useStore } from '../../context/StoreContext'
import { useToast } from '../../context/ToastContext'
import { useLanguage } from '../../context/LanguageContext'
export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useStore()
  const { t } = useLanguage()
  const notify = useToast()
  const wished = wishlist.includes(product.id)
  const categoryIndex = categories.indexOf(product.category) - 1
  const categoryLabels = t('categories').split('|')
  const categoryLabel = categoryIndex >= 0 ? categoryLabels[categoryIndex] : product.category
  const badge = product.compareAt > product.price ? t('offerBadge') : product.newArrival ? t('newBadge') : product.bestSeller ? t('bestsellerBadge') : product.badge
  const add = () => {
    if (Number(product.stock ?? 0) < 1) return
    addToCart(product)
    notify(t('addedCart'))
  }
  return <article className="product-card">
    <div className="product-image-wrap"><Link to={`/product/${product.id}`}><img src={product.image} alt={product.name}/></Link>
      {badge && <span className="product-badge">{badge}</span>}
      <button className={`favorite-button ${wished ? 'is-favorite' : ''}`} onClick={() => toggleWishlist(product.id)} aria-label={t('wishlist')}><Heart size={17} fill={wished ? 'currentColor' : 'none'}/></button>
      <button className="quick-add" onClick={add} disabled={Number(product.stock ?? 0) < 1}>{Number(product.stock ?? 0) < 1 ? t('outOfStock') : <>{t('addCart')} <Plus size={15}/></>}</button>
    </div>
    <div className="product-card-info"><div><Link to={`/product/${product.id}`} className="product-title">{product.name}</Link><span>{categoryLabel}</span></div><div className="product-card-prices"><b>{formatPrice(product.price)}</b>{product.compareAt > product.price && <del>{formatPrice(product.compareAt)}</del>}</div></div>
  </article>
}
