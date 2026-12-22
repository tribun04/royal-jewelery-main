import { ArrowRight, Gem, PackageCheck, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { useLanguage } from '../context/LanguageContext'
import ProductCard from '../components/products/ProductCard'
import SectionTitle from '../components/ui/SectionTitle'
import { categories as catalogCategories } from '../data/products'
import { useEffect, useState } from 'react'
import { api } from '../lib/api'
const categories = [
  { image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85' },
  { image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85' },
  { image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85' },
  { image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=85' }
]
export default function Home() {
  const { products, productsLoaded, productsError, reloadProducts } = useStore()
  const { t, language } = useLanguage()
  const [newsletter, setNewsletter] = useState('')
  
  const [newsletterBusy, setNewsletterBusy] = useState(false)
  const [newsletterMessage, setNewsletterMessage] = useState('')
  const [newsletterConsent, setNewsletterConsent] = useState(false)
  const [journalPosts, setJournalPosts] = useState([])
  const labels = t('categories').split('|')
  const homeCategoryIndexes = [0, 1, 4, 3]
  const featuredProducts = products.filter(product => product.featured || product.bestSeller).slice(0, 4)
  const newProducts = products.filter(product => product.newArrival).slice(0, 4)
  const offerProducts = products.filter(product => product.compareAt > product.price).slice(0, 4)
useEffect(() => {
  let active = true

  api('/blog')
    .then((data) => {
      if (!active) return

      const posts = Array.isArray(data?.posts) ? data.posts : []
      setJournalPosts(posts.slice(0, 3))
    })
    .catch(() => {
      if (active) setJournalPosts([])
    })

  return () => {
    active = false
  }
}, []) 

const subscribe = async event => {
    event.preventDefault()
    const email = event.currentTarget.elements.email.value
    setNewsletterBusy(true)
    setNewsletterMessage('')
    try {
      const result = await api('/newsletter', { method: 'POST', body: JSON.stringify({ email, marketingConsent: newsletterConsent, language }) })
      setNewsletter('')
      setNewsletterConsent(false)
      setNewsletterMessage(result.emailSent === false ? t('newsletterSaved') : t('newsletterSuccess'))
    } catch (error) {
      setNewsletterMessage(t('newsletterError'))
    } finally {
      setNewsletterBusy(false)
    }
  }
  return <main>
    <section className="hero"><div className="hero-copy"><p className="eyebrow"><span/> {t('heroEyebrow')}</p><h1 dangerouslySetInnerHTML={{ __html: t('heroTitle') }}/><p className="hero-description">{t('heroText')}</p><div className="hero-buttons"><Link to="/shop" className="button-dark">{t('discover')} <ArrowRight size={16}/></Link><Link to="/best-sellers" className="subtle-link">{t('bestseller')}</Link></div><div className="hero-signature">{t('heroSignature')}</div></div><div className="hero-visual"><img src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1500&q=90" alt={t('heroImageAlt')}/><div className="hero-seal"><Gem/><span>{t('collectionSeal')}</span></div><span className="hero-caption">{t('heroCaption')}</span></div></section>
    <section className="benefits"><div><Gem/><span><b>{t('quality')}</b><small>{t('detail')}</small></span></div><div><PackageCheck/><span><b>{t('safeDelivery')}</b><small>{t('across')}</small></span></div><div><ShieldCheck/><span><b>{t('secure')}</b><small>{t('easyOrder')}</small></span></div><div><Sparkles/><span><b>{t('timeless')}</b><small>{t('everyMoment')}</small></span></div></section>
    <section className="content-section"><SectionTitle eyebrow={t('findStyle')} title={t('unique')}/><div className="category-grid">{categories.map((item,i)=><Link to={`/shop?category=${encodeURIComponent(catalogCategories[homeCategoryIndexes[i]+1])}`} className="category-tile" key={labels[homeCategoryIndexes[i]]}><img src={item.image} alt={labels[homeCategoryIndexes[i]]}/><span>{labels[homeCategoryIndexes[i]]}<ArrowRight size={16}/></span></Link>)}</div></section>
    <section className="content-section featured-section"><SectionTitle eyebrow={t('selected')} title={t('currentFav')} action={<Link to="/shop" className="subtle-link">{t('allProducts')} <ArrowRight size={15}/></Link>}/>{products.length ? <div className="product-grid">{(featuredProducts.length ? featuredProducts : products.slice(0,4)).map(product=><ProductCard key={product.id} product={product}/>)}</div> : <CatalogState loading={!productsLoaded} error={productsError} onRetry={reloadProducts}/>}</section>
    {newProducts.length > 0 && <section className="content-section home-new-arrivals"><SectionTitle eyebrow={t('arrivalsEyebrow')} title={<>{t('arrivalsTitle').split(' ')[0]} <em>{t('arrivalsTitle').split(' ').slice(1).join(' ')}</em></>} action={<Link to="/new-arrivals" className="subtle-link">{t('viewArrivals')} <ArrowRight size={15}/></Link>}/><div className="product-grid">{newProducts.map(product=><ProductCard key={product.id} product={product}/>)}</div></section>}
    {offerProducts.length > 0 && <section className="content-section home-offers"><SectionTitle eyebrow={t('offersEyebrow')} title={<>{t('offersTitle').split(' ')[0]} <em>{t('offersTitle').split(' ').slice(1).join(' ')}</em></>} action={<Link to="/offers" className="subtle-link">{t('viewOffers')} <ArrowRight size={15}/></Link>}/><div className="product-grid">{offerProducts.map(product=><ProductCard key={product.id} product={product}/>)}</div></section>}
    <section className="moments-section"><div className="moments-heading"><p className="eyebrow">{t('momentsEyebrow')}</p><h2>{t('momentsTitle')}</h2><p>{t('momentsIntro')}</p></div><div className="moments-grid"><Link to="/shop?category=Qafore" className="moment-card"><img src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85" alt={t('everydayTitle')}/><span><small>{t('everydayEyebrow')}</small><b>{t('everydayTitle')}</b><i>{t('everydayLink')} <ArrowRight size={15}/></i></span></Link><Link to="/shop?category=Unaza" className="moment-card"><img src="https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85" alt={t('giftTitle')}/><span><small>{t('giftEyebrow')}</small><b>{t('giftTitle')}</b><i>{t('giftLink')} <ArrowRight size={15}/></i></span></Link><Link to="/shop?category=Vathë" className="moment-card"><img src="https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85" alt={t('celebrationTitle')}/><span><small>{t('celebrationEyebrow')}</small><b>{t('celebrationTitle')}</b><i>{t('celebrationLink')} <ArrowRight size={15}/></i></span></Link></div></section>
    <section className="brand-story" id="about"><div className="story-visual"><img src="https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1200&q=85" alt={t('storyImageAlt')}/></div><div className="story-copy"><p className="eyebrow">{t('philosophyEyebrow')}</p><h2>{t('little')}<br/><em>{t('big')}</em></h2><p>{t('storyText')}</p><Link to="/shop" className="button-outline">{t('knowCollection')} <ArrowRight size={16}/></Link></div></section>
    <section className="custom-design-banner"><div><p className="eyebrow">{t('customEyebrow')}</p><h2>{t('customTitleA')}<br/><em>{t('customTitleB')}</em></h2><p>{t('customText')}</p><Link to="/shop#customizer" className="button-dark">{t('customLink')} <ArrowRight size={15}/></Link></div><div className="custom-design-image"><img src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1100&q=85" alt={t('customEyebrow')}/></div></section>
    {journalPosts.length > 0 && <section className="content-section home-journal"><SectionTitle eyebrow={t('journalEyebrow')} title={t('journalTitle')} action={<Link to="/blog" className="subtle-link">{t('journalAll')} <ArrowRight size={15}/></Link>}/><div className="journal-grid">{journalPosts.map(post=><article className="journal-card" key={post.id}>{post.imageUrl && <Link to={`/blog/${post.slug}`}><img src={post.imageUrl} alt="" loading="lazy"/></Link>}<div><p className="eyebrow">{new Date(post.createdAt).toLocaleDateString(t('dateLocale'))}</p><h3><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3><p>{post.excerpt}</p><Link className="subtle-link" to={`/blog/${post.slug}`}>{t('readArticle')} <ArrowRight size={14}/></Link></div></article>)}</div></section>}
    <section className="newsletter"><p className="eyebrow">{t('newsletterEyebrow')}</p><h2>{t('newsletterTitle')}</h2><p>{t('newsletterText')}</p><form onSubmit={subscribe}><input name="email" type="email" required maxLength="254" value={newsletter} onChange={event=>setNewsletter(event.target.value)} placeholder={t('emailAddress')}/><button disabled={newsletterBusy}>{newsletterBusy ? t('sending') : t('subscribe')} <ArrowRight size={15}/></button><label className="newsletter-consent"><input type="checkbox" required checked={newsletterConsent} onChange={event=>setNewsletterConsent(event.target.checked)}/><span>{t('newsletterConsent')}</span></label></form>{newsletterMessage&&<p role="status">{newsletterMessage}</p>}</section>
  </main>
}

function CatalogState({ loading, error, onRetry }) {
  const { t } = useLanguage()
  if (loading) return <div className="catalog-state" role="status">{t('catalogLoading')}</div>
  if (error) return <div className="catalog-state" role="alert"><p>{t('catalogError')}</p><button className="button-outline" onClick={() => onRetry()}>{t('retry')}</button></div>
  return <div className="catalog-state">{t('catalogEmpty')}</div>
}
