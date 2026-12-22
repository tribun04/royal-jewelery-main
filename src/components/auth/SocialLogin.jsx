
import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../context/LanguageContext'

const GOOGLE_SCRIPT = 'https://accounts.google.com/gsi/client'
const GOOGLE_STATE_KEY = '__royalGoogleIdentityState'

function loadScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve()

    let script = document.getElementById('google-identity-services')

    if (script?.dataset.loading === 'true') {
      script.addEventListener('load', resolve, { once: true })
      script.addEventListener('error', () => reject(new Error('Could not load Google Identity Services.')), { once: true })
      return
    }

    if (!script) {
      script = document.createElement('script')
      script.id = 'google-identity-services'
      script.src = GOOGLE_SCRIPT
      script.async = true
      script.defer = true
      script.dataset.loading = 'true'

      script.onload = () => {
        script.dataset.loading = 'false'
        resolve()
      }

      script.onerror = () => reject(new Error('Could not load Google Identity Services.'))

      document.head.appendChild(script)
    }
  })
}

function nonce() {
  return window.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#4285F4" d="M43.6 24.5c0-1.5-.1-3-.4-4.4H24v8.3h11a9.4 9.4 0 0 1-4.1 6.2v5.2h6.7c3.9-3.6 6-8.9 6-15.3Z"/>
      <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.2c-1.8 1.2-4 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.3A20 20 0 0 0 24 44Z"/>
      <path fill="#FBBC05" d="M12.8 27.7a12 12 0 0 1 0-7.4V15H5.9a20 20 0 0 0 0 18l6.9-5.3Z"/>
      <path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.9-5.9C34.1 6 29.5 4 24 4A20 20 0 0 0 5.9 15l6.9 5.3c1.6-4.7 6-8.2 11.2-8.2Z"/>
    </svg>
  )
}

export default function SocialLogin({ onLogin }) {
  const { language } = useLanguage()
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  const googleMount = useRef(null)
  const onLoginRef = useRef(onLogin)
  const mountedRef = useRef(true)

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const copy = language === 'de'
    ? {
        google: 'Mit Google fortfahren',
        googleMissing: 'Google-Anmeldung benötigt eine OAuth-Web-Client-ID für diese Website.',
        progress: 'Anmeldung läuft…'
      }
    : language === 'fr'
      ? {
          google: 'Continuer avec Google',
          googleMissing: 'La connexion Google nécessite un identifiant client OAuth Web pour ce site.',
          progress: 'Connexion en cours…'
        }
      : language === 'en'
        ? {
            google: 'Continue with Google',
            googleMissing: 'Google sign-in needs a Web OAuth client ID for this website.',
            progress: 'Signing in…'
          }
        : {
            google: 'Vazhdo me Google',
            googleMissing: 'Hyrja me Google kërkon një OAuth Web Client ID për këtë faqe.',
            progress: 'Duke hyrë…'
          }

  useEffect(() => {
    onLoginRef.current = onLogin
  }, [onLogin])

  useEffect(() => {
    mountedRef.current = true

    if (!googleClientId || !googleMount.current) return

    let active = true

    loadScript()
      .then(() => {
        if (!active || !window.google?.accounts?.id) return

        let state = window[GOOGLE_STATE_KEY]

        if (!state) {
          state = {
            initialized: false,
            clientId: null,
            requestNonce: nonce(),
            callback: null
          }

          window[GOOGLE_STATE_KEY] = state
        }

        if (state.clientId && state.clientId !== googleClientId) {
          throw new Error('Google Client ID does not match the initialized client.')
        }

        // Keep the nonce used to request Google's ID token alongside the
        // callback state so the API can verify the same value in the token.
        if (!state.requestNonce) state.requestNonce = nonce()

        if (!state.initialized) {
          window.google.accounts.id.initialize({
            client_id: googleClientId,
            nonce: state.requestNonce,

            callback: async response => {
              const handler = window[GOOGLE_STATE_KEY]?.callback

              if (!response.credential || !handler) return

              handler.setBusy(true)
              handler.setError('')

              try {
                await handler.onLogin(
                  'google',
                  response.credential,
                  handler.requestNonce
                )
              } catch (err) {
                handler.setError(err.message || 'Google sign-in failed.')
              } finally {
                handler.setBusy(false)
              }
            }
          })

          state.initialized = true
          state.clientId = googleClientId
        }

        if (!active || !googleMount.current) return

        state.callback = {
          onLogin: onLoginRef.current,
          requestNonce: state.requestNonce,
          setBusy: value => mountedRef.current && setBusy(value),
          setError: value => mountedRef.current && setError(value)
        }

        googleMount.current.innerHTML = ''

        window.google.accounts.id.renderButton(
          googleMount.current,
          {
            type: 'standard',
            theme: 'outline',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            width: 360,
            locale: language
          }
        )
      })
      .catch(err => {
        if (active) setError(err.message)
      })

    return () => {
      active = false

      if (googleMount.current) {
        googleMount.current.innerHTML = ''
      }
    }
  }, [googleClientId, language])

  return (
    <div className="mx-auto mb-[17px] w-full max-w-[420px]">
      <div className="my-[13px] flex w-full justify-center">
        {googleClientId ? (
          <div
            ref={googleMount}
            aria-label={copy.google}
            className={`flex min-h-[44px] w-full justify-center overflow-hidden rounded-[3px] bg-white p-[2px] transition-opacity ${
              busy ? 'pointer-events-none opacity-60' : ''
            }`}
          />
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => setError(copy.googleMissing)}
            className="flex min-h-[44px] w-full items-center justify-center gap-[9px] rounded-[3px] border border-[#d7d2ca] bg-white px-4 text-[11px] text-[#333] transition-all duration-200 hover:border-[#a9854d] hover:bg-[#f6f3ed] disabled:cursor-wait disabled:opacity-60"
          >
            <GoogleIcon />
            <span>{copy.google}</span>
          </button>
        )}
      </div>

      {busy && (
        <p className="my-[9px] flex items-center justify-center gap-2 text-center text-[10px] text-[#9b805b]" role="status">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#e2d9cc] border-t-[#a9854d]" />
          {copy.progress}
        </p>
      )}

      {error && (
        <div className="my-[9px] rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-center text-[10px] leading-relaxed text-red-600" role="alert">
          {error}
        </div>
      )}
    </div>
  )
}
