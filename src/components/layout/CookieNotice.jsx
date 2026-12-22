import { useState } from 'react'
import { Cookie, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext'

export default function CookieNotice() {
  const { t } = useLanguage()
  const [choice, setChoice] = useState(() => localStorage.getItem('royal-cookie-choice'))
  const save = value => { localStorage.setItem('royal-cookie-choice', value); setChoice(value) }
  if (choice) return null
  return <aside className="cookie-notice" role="dialog" aria-label={t('cookieTitle')}>
    <div className="cookie-notice-icon"><Cookie size={21}/></div><div className="cookie-notice-copy"><strong>{t('cookieTitle')}</strong><p>{t('cookieText')} <Link to="/privacy">{t('cookieLearn')}</Link></p></div>
    <div className="cookie-notice-actions"><button className="cookie-essential" onClick={() => save('essential')}>{t('cookieEssential')}</button><button className="cookie-accept" onClick={() => save('all')}>{t('cookieAccept')}</button></div>
    <button className="cookie-dismiss" aria-label={t('cookieClose')} onClick={() => save('essential')}><X size={16}/></button>
  </aside>
}
