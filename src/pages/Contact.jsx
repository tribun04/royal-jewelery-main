
import { useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Gem,
  RefreshCw,
  Send,
  ShieldCheck,
  Mail,
  MessageCircle,
  User,
} from 'lucide-react'
import { api } from '../lib/api'
import { useLanguage } from '../context/LanguageContext'

const emptyForm = {
  name: '',
  email: '',
  message: '',
}

const translations = {
  en: {
    eyebrow: 'ROYAL JEWELRY',
    title: 'Get in',
    accent: 'Touch',
    description:
      'We are happy to help. Contact us with any questions about our jewelry, orders, or services.',
    emailLabel: 'EMAIL',
    serviceLabel: 'CUSTOMER SERVICE',
    location: 'Kosovo',
    response: 'We are here to help you.',
    formLabel: 'SEND US A MESSAGE',
    formTitle: 'How can we help you?',
    formDescription:
      'Complete the form below and our team will get back to you as soon as possible.',
    name: 'Full name',
    namePlaceholder: 'Enter your full name',
    email: 'Email address',
    emailPlaceholder: 'email@example.com',
    message: 'Your message',
    messagePlaceholder: 'Tell us how we can help you...',
    send: 'Send message',
    sending: 'Sending...',
    successTitle: 'Thank you!',
    successMessage:
      'Your message has been received successfully. Our team will contact you as soon as possible.',
    another: 'Send another message',
    error: 'Your message could not be sent. Please try again.',
    nameRequired: 'Please enter your name.',
    emailRequired: 'Please enter a valid email address.',
    messageRequired: 'Your message must contain at least 5 characters.',
    privacy: 'Your information is used only to respond to your inquiry.',
    required: 'All fields are required.',
  },
  de: {
    eyebrow: 'ROYAL JEWELRY',
    title: 'Kontakt',
    accent: 'aufnehmen',
    description:
      'Wir helfen Ihnen gerne. Kontaktieren Sie uns bei Fragen zu unseren Schmuckstücken, Bestellungen oder Dienstleistungen.',
    emailLabel: 'E-MAIL',
    serviceLabel: 'KUNDENSERVICE',
    location: 'Kosovo',
    response: 'Wir sind gerne für Sie da.',
    formLabel: 'SCHREIBEN SIE UNS',
    formTitle: 'Wie können wir Ihnen helfen?',
    formDescription:
      'Füllen Sie das Formular aus. Unser Team wird sich so schnell wie möglich bei Ihnen melden.',
    name: 'Vollständiger Name',
    namePlaceholder: 'Geben Sie Ihren vollständigen Namen ein',
    email: 'E-Mail-Adresse',
    emailPlaceholder: 'email@example.com',
    message: 'Ihre Nachricht',
    messagePlaceholder: 'Wie können wir Ihnen helfen?',
    send: 'Nachricht senden',
    sending: 'Wird gesendet...',
    successTitle: 'Vielen Dank!',
    successMessage:
      'Ihre Nachricht wurde erfolgreich empfangen. Unser Team wird sich schnellstmöglich bei Ihnen melden.',
    another: 'Weitere Nachricht senden',
    error: 'Ihre Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es erneut.',
    nameRequired: 'Bitte geben Sie Ihren Namen ein.',
    emailRequired: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.',
    messageRequired: 'Ihre Nachricht muss mindestens 5 Zeichen enthalten.',
    privacy: 'Ihre Angaben werden ausschließlich zur Beantwortung Ihrer Anfrage verwendet.',
    required: 'Alle Felder sind erforderlich.',
  },
  fr: {
    eyebrow: 'ROYAL JEWELRY',
    title: 'Contactez',
    accent: 'nous',
    description:
      'Nous sommes ravis de vous aider. Contactez-nous pour toute question concernant nos bijoux, vos commandes ou nos services.',
    emailLabel: 'E-MAIL',
    serviceLabel: 'SERVICE CLIENT',
    location: 'Kosovo',
    response: 'Nous sommes là pour vous aider.',
    formLabel: 'ENVOYEZ-NOUS UN MESSAGE',
    formTitle: 'Comment pouvons-nous vous aider ?',
    formDescription:
      'Remplissez le formulaire ci-dessous et notre équipe vous répondra dans les meilleurs délais.',
    name: 'Nom complet',
    namePlaceholder: 'Saisissez votre nom complet',
    email: 'Adresse e-mail',
    emailPlaceholder: 'email@example.com',
    message: 'Votre message',
    messagePlaceholder: 'Expliquez-nous comment nous pouvons vous aider...',
    send: 'Envoyer le message',
    sending: 'Envoi en cours...',
    successTitle: 'Merci !',
    successMessage:
      'Votre message a bien été reçu. Notre équipe vous contactera dans les meilleurs délais.',
    another: 'Envoyer un autre message',
    error: 'Votre message n’a pas pu être envoyé. Veuillez réessayer.',
    nameRequired: 'Veuillez saisir votre nom.',
    emailRequired: 'Veuillez saisir une adresse e-mail valide.',
    messageRequired: 'Votre message doit contenir au moins 5 caractères.',
    privacy: 'Vos informations sont utilisées uniquement pour répondre à votre demande.',
    required: 'Tous les champs sont obligatoires.',
  },
}

export default function Contact() {
  const { language } = useLanguage()
  const lang = (language || 'en').toLowerCase().slice(0, 2)
  const t = translations[lang] || translations.en

  const [form, setForm] = useState(emptyForm)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function change(field, value) {
    setForm(current => ({
      ...current,
      [field]: value,
    }))
    setError('')
  }

  async function submit(event) {
    event.preventDefault()

    if (submitting) return

    const name = form.name.trim()
    const email = form.email.trim()
    const message = form.message.trim()

    if (name.length < 2) {
      setError(t.nameRequired)
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t.emailRequired)
      return
    }

    if (message.length < 5) {
      setError(t.messageRequired)
      return
    }

    setError('')
    setSubmitting(true)

    try {
      await api('/contact', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          message,
        }),
      })

      setSent(true)
      setForm(emptyForm)
    } catch (requestError) {
      setError(requestError.message || t.error)
    } finally {
      setSubmitting(false)
    }
  }

  function resetForm() {
    setSent(false)
    setError('')
    setForm(emptyForm)
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#F8F6F1] text-[#25231F]">
      <section className="relative px-5 py-16 sm:px-8 sm:py-24">
        <div className="pointer-events-none absolute -right-32 -top-20 h-96 w-96 rounded-full bg-[#C6A76A]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-32 h-96 w-96 rounded-full bg-[#D8C8A7]/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">

          {/* Contact information */}
          <div className="py-4">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#C6A76A]/30 bg-white/60 px-4 py-2">
              <Gem size={14} className="text-[#A9874F]" />
              <span className="text-[10px] font-semibold tracking-[0.22em] text-[#927345]">
                {t.eyebrow}
              </span>
            </div>

            <h1 className="font-serif text-5xl font-medium leading-tight tracking-tight sm:text-6xl lg:text-7xl">
              {t.title}
              <br />
              <span className="font-light italic text-[#B3945C]">
                {t.accent}
              </span>
            </h1>

            <p className="mt-7 max-w-md text-sm leading-8 text-[#77736B] sm:text-base">
              {t.description}
            </p>

            <div className="my-10 h-px w-20 bg-[#C6A76A]" />

            <div className="space-y-7">
              <div className="flex items-center gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E9E3D8] bg-white text-[#B3945C]">
                  <Mail size={20} strokeWidth={1.6} />
                </div>

                <div>
                  <span className="mb-1 block text-[10px] font-semibold tracking-[0.2em] text-[#A9874F]">
                    {t.emailLabel}
                  </span>
                  <a
                    href="mailto:info@royaljewelry.com"
                    className="text-sm font-medium transition-colors hover:text-[#B3945C]"
                  >
                    info@royaljewelry.com
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E9E3D8] bg-white text-[#B3945C]">
                  <ShieldCheck size={20} strokeWidth={1.6} />
                </div>

                <div>
                  <span className="mb-1 block text-[10px] font-semibold tracking-[0.2em] text-[#A9874F]">
                    {t.serviceLabel}
                  </span>
                  <p className="text-sm font-medium">{t.location}</p>
                </div>
              </div>

              <div className="flex items-center gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E9E3D8] bg-white text-[#B3945C]">
                  <MessageCircle size={20} strokeWidth={1.6} />
                </div>

                <p className="text-sm text-[#77736B]">{t.response}</p>
              </div>
            </div>
          </div>

          {/* Contact form */}
          <div className="rounded-2xl border border-[#E9E3D8] bg-white p-6 shadow-[0_20px_60px_rgba(50,40,20,0.06)] sm:p-10 lg:p-12">
            {sent ? (
              <div
                className="flex min-h-[470px] flex-col items-center justify-center text-center"
                role="status"
              >
                <div className="mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-[#F4F0E7] text-[#A9874F]">
                  <CheckCircle2 size={42} strokeWidth={1.4} />
                </div>

                <span className="mb-3 text-[10px] font-semibold tracking-[0.25em] text-[#A9874F]">
                  ROYAL JEWELRY
                </span>

                <h2 className="font-serif text-3xl sm:text-4xl">
                  {t.successTitle}
                </h2>

                <p className="mt-5 max-w-sm text-sm leading-7 text-[#77736B]">
                  {t.successMessage}
                </p>

                <button
                  type="button"
                  onClick={resetForm}
                  className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#25231F] px-7 py-4 text-xs font-semibold tracking-wider text-white transition-all hover:bg-[#A9874F]"
                >
                  {t.another}
                  <ArrowRight size={15} />
                </button>
              </div>
            ) : (
              <>
                <div className="mb-9">
                  <span className="mb-3 block text-[10px] font-semibold tracking-[0.22em] text-[#A9874F]">
                    {t.formLabel}
                  </span>

                  <h2 className="font-serif text-3xl leading-tight sm:text-4xl">
                    {t.formTitle}
                  </h2>

                  <p className="mt-4 text-sm leading-7 text-[#88837A]">
                    {t.formDescription}
                  </p>
                </div>

                <form onSubmit={submit} className="space-y-6">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block text-xs font-semibold text-[#514D45]"
                    >
                      {t.name}
                    </label>

                    <div className="relative">
                      <User
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B3945C]"
                      />

                      <input
                        id="contact-name"
                        type="text"
                        name="name"
                        placeholder={t.namePlaceholder}
                        autoComplete="name"
                        required
                        minLength={2}
                        maxLength={100}
                        value={form.name}
                        onChange={event => change('name', event.target.value)}
                        className="w-full rounded-xl border border-[#E9E3D8] bg-[#FDFCFA] py-4 pl-12 pr-4 text-sm outline-none transition-all placeholder:text-[#B5B0A6] focus:border-[#B3945C] focus:ring-2 focus:ring-[#C6A76A]/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block text-xs font-semibold text-[#514D45]"
                    >
                      {t.email}
                    </label>

                    <div className="relative">
                      <Mail
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B3945C]"
                      />

                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        placeholder={t.emailPlaceholder}
                        autoComplete="email"
                        required
                        maxLength={254}
                        value={form.email}
                        onChange={event => change('email', event.target.value)}
                        className="w-full rounded-xl border border-[#E9E3D8] bg-[#FDFCFA] py-4 pl-12 pr-4 text-sm outline-none transition-all placeholder:text-[#B5B0A6] focus:border-[#B3945C] focus:ring-2 focus:ring-[#C6A76A]/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-2 block text-xs font-semibold text-[#514D45]"
                    >
                      {t.message}
                    </label>

                    <textarea
                      id="contact-message"
                      name="message"
                      placeholder={t.messagePlaceholder}
                      required
                      minLength={5}
                      maxLength={3000}
                      rows={6}
                      value={form.message}
                      onChange={event => change('message', event.target.value)}
                      className="w-full resize-y rounded-xl border border-[#E9E3D8] bg-[#FDFCFA] px-4 py-4 text-sm leading-7 outline-none transition-all placeholder:text-[#B5B0A6] focus:border-[#B3945C] focus:ring-2 focus:ring-[#C6A76A]/10"
                    />
                    <div className="mt-2 text-right text-[10px] text-[#AAA398]">
                      {form.message.length}/3000
                    </div>
                  </div>

                  {error && (
                    <div
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                      role="alert"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#25231F] px-6 py-4 text-xs font-semibold tracking-[0.15em] text-white transition-all duration-300 hover:bg-[#A9874F] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw size={16} className="animate-spin" />
                        {t.sending}
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        {t.send}
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>

                  <p className="text-center text-[11px] leading-6 text-[#AAA398]">
                    <ShieldCheck
                      size={13}
                      className="mr-1 inline-block align-middle text-[#B3945C]"
                    />
                    {t.privacy}
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
