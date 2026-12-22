
import { useState } from 'react'
import {
  Link,
  Navigate,
  useLocation,
  useNavigate
} from 'react-router-dom'

import {
  ArrowRight,
  LockKeyhole,
  UserRound,
  Mail,
  Phone,
  Sparkles,
  KeyRound
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import SocialLogin from '../components/auth/SocialLogin'

const translations = {
  en: {
    eyebrow: 'ROYAL JEWELRY / ACCOUNT',
    loginTitle: 'Welcome',
    loginAccent: 'back.',
    registerTitle: 'Create your',
    registerAccent: 'account.',
    loginIntro: 'Sign in to discover your personal jewellery collection.',
    registerIntro: 'Create your account and discover timeless elegance.',
    name: 'Full name',
    email: 'Email address',
    phone: 'Phone number',
    optional: '(optional)',
    password: 'Password',
    passwordHint: '(at least 10 characters)',
    login: 'Sign in',
    register: 'Create account',
    loading: 'Please wait...',
    noAccount: "Don't have an account?",
    hasAccount: 'Already have an account?',
    signUp: 'Sign up',
    signIn: 'Sign in',
    secure: 'YOUR ACCOUNT IS SECURE',
    social: 'OR CONTINUE WITH',
    welcome: 'Your journey to timeless elegance starts here.',
    forgot: 'Forgot password?',
    forgotTitle: 'Forgot your password?',
    forgotIntro: 'Enter your email address and we will send you instructions to reset your password.',
    sendReset: 'SEND RESET LINK',
    sending: 'SENDING...',
    backLogin: 'Back to sign in',
    resetSuccess: 'If an account exists with this email, you will receive password reset instructions.',
    resetError: 'Unable to send reset instructions. Please try again.',
  },

  de: {
    eyebrow: 'ROYAL JEWELRY / KONTO',
    loginTitle: 'Willkommen',
    loginAccent: 'zurück.',
    registerTitle: 'Erstelle dein',
    registerAccent: 'Konto.',
    loginIntro: 'Melde dich an und entdecke deine persönliche Schmuckkollektion.',
    registerIntro: 'Erstelle dein Konto und entdecke zeitlose Eleganz.',
    name: 'Vor- und Nachname',
    email: 'E-Mail-Adresse',
    phone: 'Telefonnummer',
    optional: '(optional)',
    password: 'Passwort',
    passwordHint: '(mindestens 10 Zeichen)',
    login: 'Anmelden',
    register: 'Konto erstellen',
    loading: 'Bitte warten...',
    noAccount: 'Du hast noch kein Konto?',
    hasAccount: 'Du hast bereits ein Konto?',
    signUp: 'Registrieren',
    signIn: 'Anmelden',
    secure: 'DEIN KONTO IST GESCHÜTZT',
    social: 'ODER WEITER MIT',
    welcome: 'Deine Reise zu zeitloser Eleganz beginnt hier.',
    forgot: 'Passwort vergessen?',
    forgotTitle: 'Passwort vergessen?',
    forgotIntro: 'Gib deine E-Mail-Adresse ein. Wir senden dir Anweisungen zum Zurücksetzen deines Passworts.',
    sendReset: 'RESET-LINK SENDEN',
    sending: 'WIRD GESENDET...',
    backLogin: 'Zurück zur Anmeldung',
    resetSuccess: 'Wenn ein Konto mit dieser E-Mail existiert, erhältst du Anweisungen zum Zurücksetzen.',
    resetError: 'Die Anweisungen konnten nicht gesendet werden. Bitte versuche es erneut.',
  },

  fr: {
    eyebrow: 'ROYAL JEWELRY / COMPTE',
    loginTitle: 'Heureux de vous',
    loginAccent: 'revoir.',
    registerTitle: 'Créez votre',
    registerAccent: 'compte.',
    loginIntro: 'Connectez-vous pour découvrir votre collection personnelle de bijoux.',
    registerIntro: 'Créez votre compte et découvrez une élégance intemporelle.',
    name: 'Nom et prénom',
    email: 'Adresse e-mail',
    phone: 'Numéro de téléphone',
    optional: '(facultatif)',
    password: 'Mot de passe',
    passwordHint: '(au moins 10 caractères)',
    login: 'Se connecter',
    register: 'Créer un compte',
    loading: 'Veuillez patienter...',
    noAccount: 'Vous n’avez pas de compte ?',
    hasAccount: 'Vous avez déjà un compte ?',
    signUp: 'S’inscrire',
    signIn: 'Se connecter',
    secure: 'VOTRE COMPTE EST SÉCURISÉ',
    social: 'OU CONTINUER AVEC',
    welcome: 'Votre voyage vers une élégance intemporelle commence ici.',
    forgot: 'Mot de passe oublié ?',
    forgotTitle: 'Mot de passe oublié ?',
    forgotIntro: 'Saisissez votre adresse e-mail pour recevoir les instructions de réinitialisation.',
    sendReset: 'ENVOYER LE LIEN',
    sending: 'ENVOI EN COURS...',
    backLogin: 'Retour à la connexion',
    resetSuccess: 'Si un compte existe avec cet e-mail, vous recevrez les instructions de réinitialisation.',
    resetError: 'Impossible d’envoyer les instructions. Veuillez réessayer.',
  },

  sq: {
    eyebrow: 'ROYAL JEWELRY / LLOGARIA',
    loginTitle: 'Mirë se u',
    loginAccent: 'riktheve.',
    registerTitle: 'Krijo',
    registerAccent: 'llogari.',
    loginIntro: 'Hyr në llogarinë tënde dhe zbulo koleksionin personal të bizhuterive.',
    registerIntro: 'Krijo llogarinë tënde dhe zbulo elegancën e përjetshme.',
    name: 'Emri dhe mbiemri',
    email: 'Adresa email',
    phone: 'Numri i telefonit',
    optional: '(opsional)',
    password: 'Fjalëkalimi',
    passwordHint: '(të paktën 10 karaktere)',
    login: 'Hyr',
    register: 'Krijo llogari',
    loading: 'Një moment...',
    noAccount: 'Nuk ke llogari?',
    hasAccount: 'Ke tashmë llogari?',
    signUp: 'Regjistrohu',
    signIn: 'Hyr',
    secure: 'LLOGARIA JOTE ËSHTË E SIGURUAR',
    social: 'OSE VAZHDO ME',
    welcome: 'Udhëtimi yt drejt elegancës fillon këtu.',
    forgot: 'Ke harruar fjalëkalimin?',
    forgotTitle: 'Ke harruar fjalëkalimin?',
    forgotIntro: 'Shkruaj adresën tënde email dhe do të të dërgojmë udhëzimet për ndryshimin e fjalëkalimit.',
    sendReset: 'DËRGO LINKUN',
    sending: 'DUKE DËRGUAR...',
    backLogin: 'Kthehu te hyrja',
    resetSuccess: 'Nëse ekziston një llogari me këtë email, do të marrësh udhëzimet për ndryshimin e fjalëkalimit.',
    resetError: 'Nuk mund të dërgohen udhëzimet. Provo përsëri.',
  }
}

export default function Login({ mode = 'login' }) {
  const { customer, login, register, socialLogin } = useAuth()
  const { language } = useLanguage()

  const navigate = useNavigate()
  const location = useLocation()

  const isRegister = mode === 'register'
  const t = translations[language] || translations.en

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  })

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Forgot password state
  const [forgotMode, setForgotMode] = useState(false)
  const [resetBusy, setResetBusy] = useState(false)
  const [resetMessage, setResetMessage] = useState('')
  const [resetError, setResetError] = useState('')

  const change = e => {
    setForm(f => ({
      ...f,
      [e.target.name]: e.target.value
    }))
  }

  if (customer) {
    return <Navigate to="/account" replace />
  }

  // Normal login / registration
  const submit = async e => {
    e.preventDefault()

    setBusy(true)
    setError('')

    try {
      if (isRegister) {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
          ...(form.phone ? { phone: form.phone } : {})
        })
      } else {
        await login(form.email, form.password)
      }

      navigate(location.state?.from || '/account', {
        replace: true
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  // Google login
  const submitSocial = async (provider, idToken, nonce, name) => {
    setBusy(true)
    setError('')

    try {
      await socialLogin(provider, idToken, nonce, name)

      navigate(location.state?.from || '/account', {
        replace: true
      })
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setBusy(false)
    }
  }

  // Forgot password request
  const requestPasswordReset = async e => {
    e.preventDefault()

    setResetBusy(true)
    setResetMessage('')
    setResetError('')

    try {
      const API_BASE =
        import.meta.env.VITE_API_URL ||
        (window.location.hostname === 'localhost'
          ? 'http://localhost:4000/api'
          : '/api')

      const response = await fetch(
        `${API_BASE}/auth/forgot-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: form.email.trim().toLowerCase()
          })
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.message || t.resetError)
      }

      setResetMessage(data.message || t.resetSuccess)
    } catch (err) {
      setResetError(err.message || t.resetError)
    } finally {
      setResetBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#faf8f3] px-4 py-12 sm:px-6 lg:py-20">

      <div className="mx-auto grid max-w-6xl overflow-hidden bg-white shadow-[0_20px_80px_rgba(45,35,20,0.07)] lg:grid-cols-2">

        {/* LEFT - BRAND PANEL */}
        <section className="relative hidden min-h-[700px] flex-col justify-between overflow-hidden bg-[#29251f] p-12 text-white lg:flex xl:p-16">

          <div className="absolute -right-40 -top-32 h-[500px] w-[500px] rounded-full border border-white/10" />
          <div className="absolute -right-20 -top-12 h-[350px] w-[350px] rounded-full border border-white/10" />
          <div className="absolute -bottom-40 -left-36 h-[450px] w-[450px] rounded-full border border-white/10" />

          <div className="relative z-10">
            <Link to="/" className="inline-block font-serif text-2xl tracking-[5px]">
              ROYAL <span className="text-[#c5a477]">JEWELRY</span>
            </Link>

            <div className="mt-32 max-w-md">
              <Sparkles size={25} className="mb-8 text-[#c5a477]" />

              <h2 className="font-serif text-5xl font-normal leading-tight xl:text-6xl">
                {t.welcome}
              </h2>

              <div className="mt-10 h-px w-20 bg-[#c5a477]" />

              <p className="mt-8 text-[10px] tracking-[4px] text-[#c5a477]">
                ELEGANCE · BEAUTY · TIMELESS
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-6 text-[9px] tracking-[2px] text-white/50">
            <span>ROYAL JEWELRY</span>
            <span>EST. WITH ELEGANCE</span>
          </div>
        </section>

        {/* RIGHT - FORM */}
        <section className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 xl:px-20">

          <div className="mx-auto w-full max-w-md">

            <Link
              to="/"
              className="mb-12 inline-block font-serif text-lg tracking-[3px] text-[#29251f] lg:hidden"
            >
              ROYAL <span className="text-[#a47b4d]">JEWELRY</span>
            </Link>

            <div className="mb-9">
              <p className="mb-5 text-[9px] font-semibold tracking-[3px] text-[#a47b4d]">
                {t.eyebrow}
              </p>

              <h1 className="font-serif text-4xl font-normal leading-tight text-[#29251f] sm:text-5xl">
                {isRegister ? t.registerTitle : t.loginTitle}{' '}
                <em className="text-[#a47b4d]">
                  {isRegister ? t.registerAccent : t.loginAccent}
                </em>
              </h1>

              <p className="mt-5 text-sm leading-7 text-[#898176]">
                {isRegister ? t.registerIntro : t.loginIntro}
              </p>
            </div>

            {/* GOOGLE LOGIN */}
            {!isRegister && (
              <>
                <div className="mb-7">
                  <SocialLogin onLogin={submitSocial} />
                </div>

                <div className="mb-7 flex items-center gap-4">
                  <div className="h-px flex-1 bg-[#eee9e1]" />
                  <span className="text-[9px] font-semibold tracking-[2px] text-[#a49a8d]">
                    {t.social}
                  </span>
                  <div className="h-px flex-1 bg-[#eee9e1]" />
                </div>
              </>
            )}

            {/* LOGIN / REGISTER FORM */}
            {!forgotMode ? (
              <form onSubmit={submit} className="space-y-5">

                {isRegister && (
                  <label className="block">
                    <span className="mb-2 block text-[10px] font-semibold tracking-[1px] text-[#625b51]">
                      {t.name}
                    </span>

                    <div className="relative">
                      <UserRound
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a47b4d]"
                      />

                      <input
                        name="name"
                        required
                        minLength="2"
                        maxLength="100"
                        value={form.name}
                        onChange={change}
                        autoComplete="name"
                        placeholder={t.name}
                        className="h-13 w-full border border-[#e9e3d9] bg-[#fcfbf8] pl-12 pr-4 text-sm text-[#29251f] outline-none transition placeholder:text-[#b1a99e] focus:border-[#a47b4d] focus:bg-white"
                      />
                    </div>
                  </label>
                )}

                <label className="block">
                  <span className="mb-2 block text-[10px] font-semibold tracking-[1px] text-[#625b51]">
                    {t.email}
                  </span>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a47b4d]"
                    />

                    <input
                      name="email"
                      type="email"
                      required
                      maxLength="254"
                      value={form.email}
                      onChange={change}
                      autoComplete="email"
                      placeholder="name@example.com"
                      className="h-13 w-full border border-[#e9e3d9] bg-[#fcfbf8] pl-12 pr-4 text-sm text-[#29251f] outline-none transition placeholder:text-[#b1a99e] focus:border-[#a47b4d] focus:bg-white"
                    />
                  </div>
                </label>

                {isRegister && (
                  <label className="block">
                    <span className="mb-2 block text-[10px] font-semibold tracking-[1px] text-[#625b51]">
                      {t.phone}{' '}
                      <span className="font-normal text-[#a49a8d]">
                        {t.optional}
                      </span>
                    </span>

                    <div className="relative">
                      <Phone
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a47b4d]"
                      />

                      <input
                        name="phone"
                        type="tel"
                        maxLength="30"
                        value={form.phone}
                        onChange={change}
                        autoComplete="tel"
                        placeholder="+383 ..."
                        className="h-13 w-full border border-[#e9e3d9] bg-[#fcfbf8] pl-12 pr-4 text-sm text-[#29251f] outline-none transition placeholder:text-[#b1a99e] focus:border-[#a47b4d] focus:bg-white"
                      />
                    </div>
                  </label>
                )}

                <label className="block">
                  <span className="mb-2 block text-[10px] font-semibold tracking-[1px] text-[#625b51]">
                    {t.password}{' '}
                    {isRegister && (
                      <span className="font-normal text-[#a49a8d]">
                        {t.passwordHint}
                      </span>
                    )}
                  </span>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a47b4d]"
                    />

                    <input
                      name="password"
                      type="password"
                      required
                      minLength={isRegister ? 10 : 1}
                      maxLength="128"
                      value={form.password}
                      onChange={change}
                      autoComplete={isRegister ? 'new-password' : 'current-password'}
                      placeholder="••••••••••"
                      className="h-13 w-full border border-[#e9e3d9] bg-[#fcfbf8] pl-12 pr-4 text-sm text-[#29251f] outline-none transition placeholder:text-[#b1a99e] focus:border-[#a47b4d] focus:bg-white"
                    />
                  </div>
                </label>

                {/* FORGOT PASSWORD LINK */}
                {!isRegister && (
                  <div className="-mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(true)
                        setError('')
                        setResetMessage('')
                        setResetError('')
                      }}
                      className="text-[11px] font-medium text-[#a47b4d] underline-offset-4 transition hover:text-[#29251f] hover:underline"
                    >
                      {t.forgot}
                    </button>
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="border border-red-200 bg-red-50 px-4 py-3 text-xs leading-6 text-red-700"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="group mt-3 flex h-14 w-full items-center justify-center gap-3 bg-[#29251f] px-6 text-[10px] font-semibold tracking-[2px] text-white transition duration-300 hover:bg-[#a47b4d] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy
                    ? t.loading
                    : isRegister
                      ? t.register
                      : t.login}

                  {!busy && (
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  )}
                </button>

                <p className="pt-3 text-center text-xs text-[#898176]">
                  {isRegister ? t.hasAccount : t.noAccount}{' '}

                  <Link
                    to={isRegister ? '/login' : '/register'}
                    className="font-semibold text-[#a47b4d] underline-offset-4 hover:underline"
                  >
                    {isRegister ? t.signIn : t.signUp}
                  </Link>
                </p>
              </form>
            ) : (

              /* FORGOT PASSWORD FORM */
              <div className="border border-[#e9e3d9] bg-[#fcfbf8] p-6 sm:p-8">

                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#f0eadf]">
                  <KeyRound size={21} className="text-[#a47b4d]" />
                </div>

                <h3 className="font-serif text-2xl text-[#29251f]">
                  {t.forgotTitle}
                </h3>

                <p className="mt-2 text-xs leading-6 text-[#898176]">
                  {t.forgotIntro}
                </p>

                <form
                  onSubmit={requestPasswordReset}
                  className="mt-5 space-y-4"
                >
                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a47b4d]"
                    />

                    <input
                      type="email"
                      name="email"
                      required
                      maxLength="254"
                      value={form.email}
                      onChange={change}
                      autoComplete="email"
                      placeholder="name@example.com"
                      className="h-12 w-full border border-[#e9e3d9] bg-white pl-12 pr-4 text-sm text-[#29251f] outline-none transition placeholder:text-[#b1a99e] focus:border-[#a47b4d]"
                    />
                  </div>

                  {resetMessage && (
                    <p
                      role="status"
                      className="border border-green-200 bg-green-50 px-3 py-3 text-xs leading-6 text-green-700"
                    >
                      {resetMessage}
                    </p>
                  )}

                  {resetError && (
                    <p
                      role="alert"
                      className="border border-red-200 bg-red-50 px-3 py-3 text-xs leading-6 text-red-700"
                    >
                      {resetError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={resetBusy}
                    className="flex h-12 w-full items-center justify-center gap-2 bg-[#29251f] px-5 text-[10px] font-semibold tracking-[2px] text-white transition hover:bg-[#a47b4d] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {resetBusy ? t.sending : t.sendReset}
                    {!resetBusy && <ArrowRight size={15} />}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(false)
                      setResetMessage('')
                      setResetError('')
                    }}
                    className="w-full py-2 text-xs text-[#898176] transition hover:text-[#a47b4d]"
                  >
                    ← {t.backLogin}
                  </button>
                </form>
              </div>
            )}

            {/* SECURITY FOOTER */}
            <div className="mt-12 flex items-center justify-center gap-2 border-t border-[#eee9e1] pt-6">
              <LockKeyhole size={13} className="text-[#a47b4d]" />
              <span className="text-[8px] font-semibold tracking-[2px] text-[#a49a8d]">
                {t.secure}
              </span>
            </div>

          </div>
        </section>
      </div>
    </main>
  )
}
