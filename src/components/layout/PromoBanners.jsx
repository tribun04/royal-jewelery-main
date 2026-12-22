import { ArrowRight, Sparkles, Tag } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext'

export default function PromoBanners() {
  const { pathname } = useLocation()
  const { t } = useLanguage()
  if (pathname !== '/') return null
  return <section className="promo-banners" aria-label={t('promoTitle')}>
    <Link to="/offers" className="promo-banner promo-banner-offers"><span className="promo-banner-icon"><Tag size={18}/></span><span><small>{t('promoOffersEyebrow')}</small><strong>{t('promoOffersTitle')}</strong></span><ArrowRight size={16}/></Link>
    <Link to="/new-arrivals" className="promo-banner promo-banner-new"><span className="promo-banner-icon"><Sparkles size={18}/></span><span><small>{t('promoNewEyebrow')}</small><strong>{t('promoNewTitle')}</strong></span><ArrowRight size={16}/></Link>
  </section>
}
