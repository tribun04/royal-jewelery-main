import { Link } from 'react-router-dom'
import { Gem, Instagram, Facebook } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import payseraLogo from '../../assets/logos/paysera.svg'
import visaLogo from '../../assets/logos/visa.svg'
import mastercardLogo from '../../assets/logos/mastercard.svg'
import dhlLogo from '../../assets/logos/dhl_main_logo.png'

export default function Footer() {
  const { t } = useLanguage()
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-about">
          <Link to="/" className="wordmark footer-wordmark">
            <span className="wordmark-icon"><Gem /></span>
            <span>ROYAL <i>JEWELRY</i><small>TIMELESS ELEGANCE</small></span>
          </Link>
          <p>{t('footerAbout')}</p>
          <div className="social-links">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram /></a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook /></a>
          </div>
        </div>

        <div>
          <h4>{t('explore')}</h4>
          <Link to="/shop">{t('navCollection')}</Link>
          <Link to="/categories">{t('categories').split('|')[0]}</Link>
          <Link to="/new-arrivals">{t('navNew')}</Link>
          <Link to="/best-sellers">{t('bestseller')}</Link>
          <Link to="/offers">{t('navOffers')}</Link>
          <Link to="/blog">{t('navBlog')}</Link>
          <Link to="/wishlist">{t('wishlist')}</Link>
        </div>

        <div>
          <h4>{t('service')}</h4>
          <Link to="/contact">{t('contact')}</Link>
          <Link to="/shipping">{t('shipping')}</Link>
          <Link to="/faq">{t('faq')}</Link>
          <Link to="/tracking">{t('trackOrder')}</Link>
          <a href="mailto:info@royaljewelry.com">info@royaljewelry.com</a>
        </div>

        <div>
          <h4>{t('information')}</h4>
          <Link to="/privacy">{t('privacy')}</Link>
          <Link to="/terms">{t('terms')}</Link>
          <span>{t('cod')}</span>
          <span>{t('serving')}</span>
        </div>
      </div>
      <div className="footer-trust" aria-label="Payment and delivery information">
        <div className="footer-trust-group">
          <span className="footer-trust-label">PAYMENT METHODS</span>
          <img className="footer-logo footer-logo-paysera" src={payseraLogo} alt="Paysera" />
          <img className="footer-logo footer-logo-visa" src={visaLogo} alt="Visa" />
          <img className="footer-logo footer-logo-mastercard" src={mastercardLogo} alt="Mastercard" />
        </div>
        <div className="footer-trust-group">
          <span className="footer-trust-label">DELIVERY</span>
          <img className="footer-logo footer-logo-dhl" src={dhlLogo} alt="DHL" />
        </div>
      </div>
      <div className="footer-bottom">
        <span>&copy; {new Date().getFullYear()} Royal Jewelry. {t('copyright')}</span>
        <span>{t('designed')} <b>&#10022;</b></span>
      </div>
    </footer>
  )
}
