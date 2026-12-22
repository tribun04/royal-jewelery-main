import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Gem, Heart, Menu, ShoppingBag, UserRound, X } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { useLanguage } from '../../context/LanguageContext'
import { api } from '../../lib/api'
export default function Header() {
  const location = useLocation()
  const { cartCount, wishlist } = useStore()
  const { language, setLanguage, t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [announcement, setAnnouncement] = useState(null)
  useEffect(() => {
    let active = true
    api('/settings/announcement').then(result => { if (active) setAnnouncement(result.announcement) }).catch(() => {})
    return () => { active = false }
  }, [location.pathname])
  const close = () => setOpen(false)
  const announcementText = announcement?.[language] ?? t('announcement')
  return <>
    {announcementText && <div className="announcement">{announcementText}</div>}
    <header className="header">
      <button className="mobile-menu icon-button" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X/> : <Menu/>}</button>
      <nav className={`main-nav ${open ? 'nav-open' : ''}`}>
        <NavLink to="/" onClick={close}>{t('navHome')}</NavLink><NavLink to="/shop" onClick={close}>{t('navCollection')}</NavLink><NavLink to="/new-arrivals" onClick={close}>{t('navNew')}</NavLink><NavLink to="/offers" onClick={close}>{t('navOffers')}</NavLink><NavLink to="/blog" onClick={close}>{t('navBlog')}</NavLink><Link to="/about" onClick={close}>{t('navAbout')}</Link>
      </nav>
      <Link to="/" className="wordmark"><span className="wordmark-icon"><Gem size={19}/></span><span>ROYAL <i>JEWELRY</i><small>TIMELESS ELEGANCE</small></span></Link>
      <div className="header-actions">
        <label className="language-select"><span>{t('language')}</span><span className={`language-flag flag-${language}`} aria-hidden="true"/><select value={language} onChange={e=>setLanguage(e.target.value)} aria-label={t('language')} title={t('language')}><option value="en">EN</option><option value="de">DE</option><option value="fr">FR</option></select></label>
        <Link className="icon-button wishlist-link" to="/wishlist" aria-label={t('wishlist')}><Heart/><b>{wishlist.length}</b></Link>
        <Link className="icon-button" to="/account" aria-label="Llogaria"><UserRound/></Link>
        <Link className="icon-button" to="/cart" aria-label={t('cart')}><ShoppingBag/><b>{cartCount}</b></Link>
      </div>
    </header>
  </>
}
