import { useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories } from '../data/products'
import { useLanguage } from '../context/LanguageContext'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/products/ProductCard'

export default function NewArrivals() {
  const { products, productsLoaded, productsError, reloadProducts } = useStore()
  const { t } = useLanguage()
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('newest')
  const arrivals = products.filter(product => product.newArrival)
  const availableCategories = [...new Set(arrivals.map(product => product.category).filter(Boolean))]
  const categoryLabels = t('categories').split('|')
  const labelFor = value => value === 'all' ? t('arrivalAllCategories') : categoryLabels[categories.indexOf(value) - 1] || value
  const visibleProducts = useMemo(() => arrivals
    .filter(product => category === 'all' || product.category === category)
    .sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
  [arrivals, category, sort])

  return <main className="page-container arrivals-page">
    <section className="arrivals-hero">
      <div className="arrivals-hero-copy"><p className="eyebrow"><Sparkles size={13}/>{t('arrivalPageEyebrow')}</p><h1>{t('arrivalTitleLead')}<br/><em>{t('arrivalTitleAccent')}</em></h1><p>{t('arrivalIntro')}</p><div className="arrivals-hero-actions"><a className="button-dark" href="#arrival-products">{t('arrivalCta')} <ArrowDown size={15}/></a><span><b>{arrivals.length.toString().padStart(2, '0')}</b> {t('arrivalCount')}</span></div><div className="arrivals-signature">ROYAL JEWELRY <i>·</i> {t('arrivalEdition')}</div></div>
      <div className="arrivals-hero-visual"><img src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1400&q=90" alt={t('arrivalImageAlt')}/><span className="arrivals-photo-label">{t('arrivalIssue')} <i>№ 01</i></span><div className="arrivals-stamp"><Sparkles size={17}/><span>{t('arrivalSeason')}</span></div></div>
    </section>
    <section className="arrivals-catalog" id="arrival-products"><div className="arrivals-section-heading"><div><p className="eyebrow">{t('arrivalCollectionEyebrow')}</p><h2>{t('arrivalCollectionTitle')}</h2><p>{t('arrivalCollectionIntro')}</p></div><label className="arrivals-sort"><span>{t('sortProducts')}</span><select value={sort} onChange={event => setSort(event.target.value)}><option value="newest">{t('newest')}</option><option value="low">{t('lowHigh')}</option><option value="high">{t('highLow')}</option></select></label></div>
      <div className="arrivals-filters"><button className={category === 'all' ? 'active' : ''} onClick={() => setCategory('all')}>{t('arrivalAllCategories')}</button>{availableCategories.map(item => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{labelFor(item)}</button>)}<span>{visibleProducts.length} {t('products')}</span></div>
      {!productsLoaded ? <div className="empty-state" role="status">{t('catalogLoading')}</div> : productsError ? <div className="empty-state" role="alert"><p>{t('catalogError')}</p><button className="button-outline" onClick={() => reloadProducts()}>{t('retry')}</button></div> : visibleProducts.length ? <div className="product-grid arrivals-grid">{visibleProducts.map((product, index) => <div className="arrival-product" key={product.id}><span className="arrival-index">{String(index + 1).padStart(2, '0')} <i>·</i> {t('arrivalIssue')}</span><ProductCard product={product}/></div>)}</div> : <div className="arrivals-empty"><Sparkles size={23}/><h3>{t('arrivalEmpty')}</h3><Link to="/shop" className="subtle-link">{t('arrivalCta')} <ArrowRight size={15}/></Link></div>}
    </section>
  </main>
}
