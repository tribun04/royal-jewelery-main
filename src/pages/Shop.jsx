import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, Gem, Search, SlidersHorizontal, Sparkles } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { categories, formatPrice } from '../data/products'
import { useStore } from '../context/StoreContext'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'
import ProductCard from '../components/products/ProductCard'
import ConfiguratorFields, { defaultConfiguration, isCustomizableProduct } from '../components/products/ConfiguratorFields'
import { normalizeDesignReference } from '../lib/productConfiguration'

export default function Shop() {
  const { products, productsLoaded, productsError, reloadProducts, addToCart } = useStore()
  const { t } = useLanguage()
  const notify = useToast()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('featured')
  const [offersOnly, setOffersOnly] = useState(false)
  const [inStockOnly, setInStockOnly] = useState(false)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [selectedProductId, setSelectedProductId] = useState('')
  const [configuration, setConfiguration] = useState(defaultConfiguration)
  const [customizerOpen, setCustomizerOpen] = useState(false)
  const [customStep, setCustomStep] = useState(0)
  const [customizerError, setCustomizerError] = useState('')
  const category = params.get('category') || categories[0]
  const customizableProducts = products.filter(isCustomizableProduct)
  const customizationSteps = [
    { title: t('wizardProductTitle'), description: t('wizardProductDescription') },
    { title: t('wizardStyleTitle'), description: t('wizardStyleDescription') },
    { title: t('wizardDetailsTitle'), description: t('wizardDetailsDescription') },
    { title: t('wizardReviewTitle'), description: t('wizardReviewDescription') }
  ]
  const configValue = (field, value) => {
    if (field === 'material') return value === 'Argjend 925' ? t('silver925') : t('goldPlated')
    if (field === 'pendant') return ({ 'Pa varëse': t('pendantNone'), 'Zemër': t('pendantHeart'), 'Yll': t('pendantStar'), 'Inicial': t('pendantInitial') })[value] || value
    return value
  }

  useEffect(() => {
    if (window.location.hash === '#customizer') {
      setCustomizerOpen(true)
      requestAnimationFrame(() => document.getElementById('customizer')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
  }, [])
  useEffect(() => {
    if (!customizableProducts.some(product => product.id === selectedProductId)) setSelectedProductId(customizableProducts[0]?.id || '')
  }, [products, selectedProductId])

  const selectedProduct = customizableProducts.find(product => product.id === selectedProductId)
  const updateConfiguration = event => {
    setConfiguration(current => ({ ...current, [event.target.name]: event.target.value }))
    if (event.target.name === 'designReference') setCustomizerError('')
  }
  const nextCustomStep = () => {
    if (customStep === 2) {
      try {
        const designReference = normalizeDesignReference(configuration.designReference)
        setConfiguration(current => ({ ...current, designReference }))
      } catch {
        setCustomizerError(t('referenceUrlError'))
        return
      }
    }
    setCustomizerError('')
    setCustomStep(step => Math.min(step + 1, 3))
  }
  const addConfiguredProduct = () => {
    if (!selectedProduct || selectedProduct.stock < 1) return
    try {
      const normalized = { ...configuration, designReference: normalizeDesignReference(configuration.designReference) }
      addToCart(selectedProduct, 1, normalized)
      setCustomizerError('')
      notify(t('customizerAdded'))
    } catch {
      setCustomizerError(t('referenceUrlError'))
    }
  }
  const filtered = useMemo(() => products
    .filter(product => (category === categories[0] || product.category === category) && `${product.name} ${product.category} ${product.material || ''}`.toLowerCase().includes(query.trim().toLowerCase()))
    .filter(product => !offersOnly || product.compareAt > product.price)
    .filter(product => !inStockOnly || product.stock > 0)
    .filter(product => minPrice === '' || product.price >= Number(minPrice))
    .filter(product => maxPrice === '' || product.price <= Number(maxPrice))
    .sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : sort === 'newest' ? new Date(b.createdAt || 0) - new Date(a.createdAt || 0) : Number(b.featured || b.bestSeller) - Number(a.featured || a.bestSeller)),
  [products, category, query, sort, offersOnly, inStockOnly, minPrice, maxPrice])
  const labels = t('categories').split('|')
  const labelFor = item => item === categories[0] ? t('all') : labels[categories.indexOf(item) - 1] || item
  const wizardLabels = [t('wizardProduct'), t('wizardStyle'), t('wizardDetails'), t('wizardReview')]

  return <main className="page-container">
    <div className="page-heading"><p className="eyebrow">ROYAL JEWELRY / {t('navCollection').toUpperCase()}</p><h1>{t('shop')}</h1><p>{t('shopIntro')}</p></div>
    <section className={`customizer-option ${customizerOpen ? 'is-open' : ''}`} id="customizer" aria-labelledby="customizer-prompt-title">
      <div className="customizer-prompt">
        <div className="customizer-mark"><Gem size={23}/><Sparkles size={13}/></div>
        <div className="customizer-prompt-copy"><p className="eyebrow">{t('customizerEyebrow')}</p><h2 id="customizer-prompt-title">{t('customizerTitleLead')}<br/><em>{t('customizerTitleAccent')}</em></h2><p>{t('customizerIntro')}</p><div className="customizer-steps"><span>01 <b>{t('customizerStepLength')}</b></span><i/><span>02 <b>{t('customizerStepMaterial')}</b></span><i/><span>03 <b>{t('customizerStepDetails')}</b></span></div></div>
        <button className="customizer-toggle" aria-expanded={customizerOpen} aria-controls="customizer-panel" onClick={() => setCustomizerOpen(open => !open)}>{customizerOpen ? t('customizerClose') : t('customizerOpen')}<ChevronDown size={17}/></button>
      </div>
      {customizerOpen && <section className="shop-customizer" id="customizer-panel" aria-label={t('customizerPersonalize')}>
        <aside className="customizer-preview"><div className="customizer-preview-image">{selectedProduct?.image ? <img src={selectedProduct.image} alt={selectedProduct.name}/> : <Gem size={38}/>}<span className="customizer-preview-tag"><Sparkles size={12}/> {t('customizerPersonalize')}</span></div><div className="customizer-preview-info"><p className="eyebrow">{t('customizerPreviewEyebrow')}</p><h3>{selectedProduct?.name || t('customizerProductPlaceholder')}</h3>{selectedProduct && <strong>{formatPrice(selectedProduct.price)}</strong>}<p>{t('customizerPreviewText')}</p></div><div className="customizer-preview-note"><Gem size={15}/><span>{t('customizerSavedNote')}</span></div></aside>
        <div className="customizer-wizard"><div className="customizer-wizard-head"><div><p className="eyebrow">{t('wizardEyebrow')} · {customStep + 1}/4</p><h3>{customizationSteps[customStep].title}</h3><p>{customizationSteps[customStep].description}</p></div><span className="wizard-count">0{customStep + 1}<i>/</i>04</span></div><ol className="wizard-progress" aria-label={t('customizerPersonalize')}>{customizationSteps.map((step, index) => <li key={step.title} className={index === customStep ? 'current' : index < customStep ? 'complete' : ''}><span>{index < customStep ? '✓' : `0${index + 1}`}</span><small>{wizardLabels[index]}</small></li>)}</ol>
          {!productsLoaded ? <div className="wizard-message">{t('customizerLoading')}</div> : productsError ? <div className="wizard-message" role="alert">{t('catalogError')}<button className="button-outline" onClick={() => reloadProducts()}>{t('retry')}</button></div> : customizableProducts.length === 0 ? <div className="wizard-message">{t('customizerUnavailable')}</div> : <>
            <div className="wizard-fields">{customStep === 0 && <label className="config-product-select">{t('baseProductLabel')}<select value={selectedProduct?.id || ''} onChange={event => setSelectedProductId(event.target.value)}>{customizableProducts.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>}{customStep === 1 && <ConfiguratorFields value={configuration} onChange={updateConfiguration} fields={['chainLength', 'material', 'pendant']}/>}{customStep === 2 && <ConfiguratorFields value={configuration} onChange={updateConfiguration} fields={['designNote', 'designReference']}/>}{customStep === 3 && <div className="customizer-review"><div><span>{t('reviewProduct')}</span><b>{selectedProduct?.name}</b></div><div><span>{t('reviewLength')}</span><b>{configuration.chainLength}</b></div><div><span>{t('reviewMaterial')}</span><b>{configValue('material', configuration.material)}</b></div><div><span>{t('reviewPendant')}</span><b>{configValue('pendant', configuration.pendant)}</b></div>{configuration.designNote && <div><span>{t('reviewNote')}</span><b>{configuration.designNote}</b></div>}{configuration.designReference && <div><span>{t('reviewReference')}</span><b className="review-reference">{configuration.designReference}</b></div>}<div className="review-price"><span>{t('basePrice')}</span><strong>{formatPrice(selectedProduct?.price || 0)}</strong></div><small>{t('customizerOrderNote')}</small></div>}</div>
            {customizerError && <p className="wizard-message" role="alert">{customizerError}</p>}
            <div className="wizard-actions">{customStep > 0 ? <button className="wizard-back" onClick={() => setCustomStep(step => step - 1)}>{t('wizardBack')} <ArrowLeft size={15}/></button> : <span className="wizard-hint">{t('wizardHint')}</span>}{customStep < customizationSteps.length - 1 ? <button className="button-dark" onClick={nextCustomStep}>{t('wizardNext')} <ArrowRight size={15}/></button> : <button className="button-dark" disabled={!selectedProduct || selectedProduct.stock < 1} onClick={addConfiguredProduct}>{t('addDesignToCart')} <ArrowRight size={15}/></button>}</div>
          </>}
        </div>
      </section>}
    </section>
    <div className="shop-controls"><div className="category-filters">{categories.map(item => <button key={item} className={category === item ? 'active' : ''} onClick={() => setParams(item === categories[0] ? {} : { category: item })}>{labelFor(item)}</button>)}</div><div className="shop-filter-tools"><label className="search-field"><Search size={16}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder={t('search')} aria-label={t('search')}/></label><label className="sort-field"><SlidersHorizontal size={15}/><select value={sort} onChange={event => setSort(event.target.value)} aria-label={t('sortProducts')}><option value="featured">{t('recommended')}</option><option value="newest">{t('newest')}</option><option value="low">{t('lowHigh')}</option><option value="high">{t('highLow')}</option></select></label></div></div>
    <div className="advanced-filters"><label className="filter-check"><input type="checkbox" checked={offersOnly} onChange={event => setOffersOnly(event.target.checked)}/>{t('onlyOffers')}</label><label className="filter-check"><input type="checkbox" checked={inStockOnly} onChange={event => setInStockOnly(event.target.checked)}/>{t('inStock')}</label><label className="price-filter">{t('priceFrom')}<input type="number" min="0" step="1" value={minPrice} onChange={event => setMinPrice(event.target.value)}/></label><label className="price-filter">{t('priceTo')}<input type="number" min="0" step="1" value={maxPrice} onChange={event => setMaxPrice(event.target.value)}/></label>{(offersOnly || inStockOnly || minPrice || maxPrice || query) && <button className="clear-filters" onClick={() => { setOffersOnly(false); setInStockOnly(false); setMinPrice(''); setMaxPrice(''); setQuery('') }}>{t('clearFilters')}</button>}</div>
    <div className="catalog-meta"><span>{filtered.length} {t('products')}</span><span>{t('catalogSignature')}</span></div>{!productsLoaded ? <div className="empty-state" role="status">{t('catalogLoading')}</div> : productsError ? <div className="empty-state" role="alert"><p>{t('catalogError')}</p><button className="button-outline" onClick={() => reloadProducts()}>{t('retry')}</button></div> : filtered.length ? <div className="product-grid">{filtered.map(product => <ProductCard key={product.id} product={product}/>)}</div> : <div className="empty-state">{t('noResults')}</div>}
  </main>
}

