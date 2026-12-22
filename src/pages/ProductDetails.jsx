import { useEffect, useState } from 'react'
import { ArrowLeft, Heart, Minus, Plus, ShieldCheck, Truck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { formatPrice } from '../data/products'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import ProductCard from '../components/products/ProductCard'
import ConfiguratorFields, { defaultConfiguration, isCustomizableProduct } from '../components/products/ConfiguratorFields'
import NotFound from './NotFound'

export default function ProductDetails() {
  const { id } = useParams()
  const { products, productsLoaded, productsError, reloadProducts, addToCart, wishlist, toggleWishlist } = useStore()
  const notify = useToast()
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState('')
  const [configuration, setConfiguration] = useState(defaultConfiguration)
  useEffect(() => {
    setQuantity(1)
    setConfiguration(defaultConfiguration)
    setActiveImage('')
  }, [id])
  const product = products.find(item => item.id === id || item.slug === id || item.sku === id)

  if (!product && !productsLoaded) return <main className="page-container"><div className="empty-state" role="status">Produkti po ngarkohet nga databaza…</div></main>
  if (!product && productsError) return <main className="page-container"><div className="empty-state" role="alert"><h2>{productsError}</h2><button className="button-outline" onClick={() => reloadProducts()}>Provo përsëri</button><Link className="subtle-link" to="/shop">Kthehu te koleksioni</Link></div></main>
  if (!product) return <NotFound />

  const stock = Number(product.stock ?? 0)
  const galleryImages = product.images?.length ? product.images : product.image ? [product.image] : []
  const mainImage = activeImage || galleryImages[0] || ''
  const maxPurchaseQuantity = Math.min(stock, 30)
  const customizable = isCustomizableProduct(product)
  const related = products.filter(item => item.category === product.category && item.id !== product.id).slice(0, 4)
  const wished = wishlist.includes(product.id)
  const setOption = event => setConfiguration(current => ({ ...current, [event.target.name]: event.target.value }))

  return <main className="page-container detail-page">
    <Link to="/shop" className="back-link"><ArrowLeft size={15} /> Kthehu te koleksioni</Link>
    <div className="product-detail">
      <div className="detail-gallery"><div className="detail-image"><img src={mainImage} alt={product.name} /></div>{galleryImages.length > 1 && <div className="detail-thumbnails" aria-label="Fotot e produktit">{galleryImages.map((image, index) => <button key={`${image}-${index}`} className={mainImage === image ? 'selected' : ''} onClick={() => setActiveImage(image)} aria-label={`Shiko foton ${index + 1}`} aria-pressed={mainImage === image}><img src={image} alt="" /></button>)}</div>}</div>
      <div className="detail-info">
        <p className="eyebrow">{product.category} / {product.sku || product.id}</p>
        <h1>{product.name}</h1>
        <div className="detail-price-wrap"><strong className="detail-price">{formatPrice(product.price)}</strong>{product.compareAt > product.price && <del>{formatPrice(product.compareAt)}</del>}</div>
        <p className="detail-description">{product.description}</p>
        <div className="detail-spec"><span>Materiali</span><b>{product.material || 'Material i përzgjedhur'}</b></div>
        {customizable && <section className="product-configurator" aria-labelledby="config-title">
          <h2 id="config-title">Personalizo zinxhirin</h2>
          <p>Zgjedhjet ruhen bashkë me produktin në porosi.</p>
          <ConfiguratorFields value={configuration} onChange={setOption} />
          <small>Konfigurimi ruhet me porosinë. Çmimi i shfaqur është çmimi bazë i produktit.</small>
        </section>}
        <div className="detail-quantity">
          <span>Sasia</span>
          <div className="quantity-stepper">
            <button aria-label="Zvogëlo sasinë" disabled={quantity <= 1 || stock < 1} onClick={() => setQuantity(value => Math.max(1, value - 1))}><Minus size={13} /></button>
            <b>{quantity}</b>
            <button aria-label="Rrit sasinë" disabled={quantity >= maxPurchaseQuantity} onClick={() => setQuantity(value => Math.min(maxPurchaseQuantity, value + 1))}><Plus size={13} /></button>
          </div>
          <span>{stock > 0 ? `${stock} në dispozicion` : 'Jashtë stokut'}</span>
        </div>
        <div className="detail-actions">
          <button className="button-dark" disabled={stock < 1} onClick={() => { addToCart(product, quantity, customizable ? configuration : undefined); notify('Produkti u shtua në shportë') }}>
            {stock < 1 ? 'Jashtë stokut' : <>Shto në shportë <Plus size={16} /></>}
          </button>
          <button className={`detail-wish ${wished ? 'is-favorite' : ''}`} aria-label="Ruaj te të preferuarat" onClick={() => toggleWishlist(product.id)}><Heart fill={wished ? 'currentColor' : 'none'} /></button>
        </div>
        <div className="detail-promises"><span><Truck /> Dërgesë në gjithë Kosovën</span><span><ShieldCheck /> Pagesë në dorëzim</span></div>
      </div>
    </div>
    {related.length > 0 && <section className="related-products"><h2>Mund të të pëlqejnë edhe</h2><div className="product-grid">{related.map(item => <ProductCard key={item.id} product={item} />)}</div></section>}
  </main>
}
