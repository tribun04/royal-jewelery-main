import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { api } from '../lib/api'
import { useLanguage } from '../context/LanguageContext'

export default function Unsubscribe() {
  const [params] = useSearchParams()
  const { t } = useLanguage()
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    api(`/newsletter/unsubscribe?token=${encodeURIComponent(params.get('token') || '')}`)
      .then(() => setStatus('done')).catch(() => setStatus('error'))
  }, [params])
  return <main className="page-container"><div className="empty-state unsubscribe-state"><CheckCircle2/><h1>{status === 'loading' ? t('unsubscribeLoading') : status === 'done' ? t('unsubscribeDone') : t('unsubscribeError')}</h1><p>{status === 'done' ? t('unsubscribeDoneText') : status === 'error' ? t('unsubscribeErrorText') : t('unsubscribeWait')}</p></div></main>
}
