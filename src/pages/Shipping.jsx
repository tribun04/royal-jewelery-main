
import {
  Gem,
  Truck,
  MapPin,
  PackageCheck,
  Clock,
  Search,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

const translations = {
  en: {
    eyebrow: 'DELIVERY INFORMATION',
    title: 'Shipping &',
    accent: 'Delivery',
    description:
      'Everything you need to know about delivery, shipping costs, order preparation, and tracking your Royal Jewelry purchase.',
    country: 'DELIVERY AREA',
    countryTitle: 'We deliver across Kosovo.',
    countryText:
      'Royal Jewelry currently accepts deliveries throughout Kosovo. Your delivery address and contact details are requested during checkout.',
    priceTitle: 'Simple and transparent delivery fees.',
    standard: 'Standard delivery',
    free: 'Free delivery',
    under: 'Orders below €100',
    above: 'Orders of €100 or more',
    amount: '€4',
    freeAmount: 'FREE',
    threshold: 'Free delivery from €100',
    detailsTitle: 'Everything about your delivery',
    detailsSubtitle:
      'A clear overview of what happens after you place your order.',
    steps: [
      {
        title: 'Order preparation',
        text: 'After your order is registered, our team prepares it for delivery. If we need additional information about your address or delivery arrangements, we will contact you using the phone number you provided.',
      },
      {
        title: 'Delivery information',
        text: 'Please provide a complete and accurate delivery address and an active phone number during checkout. This helps our team and delivery service coordinate your order.',
      },
      {
        title: 'Track your order',
        text: 'Keep your order code after completing your purchase. You can use it together with your phone number on our tracking page to check the latest available order status.',
      },
      {
        title: 'Delivery support',
        text: 'If you have a question about your delivery or need help with your order, our customer service team is available through the contact page.',
      },
    ],
    trackingTitle: 'Your order, one step away.',
    trackingText:
      'Already placed an order? Use your order code and phone number to check its latest status.',
    trackingButton: 'Track my order',
    contactTitle: 'Need help with delivery?',
    contactText:
      'Our team is happy to help with questions about your delivery, address, or order.',
    contactButton: 'Contact us',
    note: 'The final delivery cost is displayed at checkout before you confirm your order.',
    footer: 'ROYAL JEWELRY — A little luxury, every day.',
  },

  de: {
    eyebrow: 'LIEFERINFORMATIONEN',
    title: 'Versand &',
    accent: 'Lieferung',
    description:
      'Alle wichtigen Informationen zu Lieferung, Versandkosten, Bestellvorbereitung und Sendungsverfolgung bei Royal Jewelry.',
    country: 'LIEFERGEBIET',
    countryTitle: 'Wir liefern in ganz Kosovo.',
    countryText:
      'Royal Jewelry liefert derzeit innerhalb des gesamten Kosovo. Ihre Lieferadresse und Kontaktdaten werden während des Bestellvorgangs abgefragt.',
    priceTitle: 'Einfache und transparente Versandkosten.',
    standard: 'Standardlieferung',
    free: 'Kostenlose Lieferung',
    under: 'Bestellungen unter 100 €',
    above: 'Bestellungen ab 100 €',
    amount: '4 €',
    freeAmount: 'KOSTENLOS',
    threshold: 'Kostenlose Lieferung ab 100 €',
    detailsTitle: 'Alles rund um Ihre Lieferung',
    detailsSubtitle:
      'Ein klarer Überblick darüber, was nach Ihrer Bestellung passiert.',
    steps: [
      {
        title: 'Bestellvorbereitung',
        text: 'Nach Registrierung Ihrer Bestellung bereitet unser Team diese für den Versand vor. Falls zusätzliche Informationen zu Ihrer Adresse oder Lieferung benötigt werden, kontaktieren wir Sie über die angegebene Telefonnummer.',
      },
      {
        title: 'Lieferinformationen',
        text: 'Bitte geben Sie beim Checkout eine vollständige und korrekte Lieferadresse sowie eine aktive Telefonnummer an. So können unser Team und der Lieferdienst Ihre Bestellung koordinieren.',
      },
      {
        title: 'Bestellung verfolgen',
        text: 'Bewahren Sie nach Ihrem Einkauf Ihren Bestellcode auf. Zusammen mit Ihrer Telefonnummer können Sie ihn auf unserer Sendungsverfolgungsseite verwenden, um den aktuellen Bestellstatus abzurufen.',
      },
      {
        title: 'Lieferunterstützung',
        text: 'Wenn Sie Fragen zu Ihrer Lieferung haben oder Hilfe zu Ihrer Bestellung benötigen, steht Ihnen unser Kundenservice über die Kontaktseite zur Verfügung.',
      },
    ],
    trackingTitle: 'Ihre Bestellung immer im Blick.',
    trackingText:
      'Haben Sie bereits bestellt? Prüfen Sie den aktuellen Status mit Ihrem Bestellcode und Ihrer Telefonnummer.',
    trackingButton: 'Bestellung verfolgen',
    contactTitle: 'Hilfe bei Ihrer Lieferung benötigt?',
    contactText:
      'Unser Team hilft Ihnen gerne bei Fragen zu Ihrer Lieferung, Adresse oder Bestellung.',
    contactButton: 'Kontaktieren Sie uns',
    note: 'Die endgültigen Versandkosten werden vor der Bestellbestätigung im Checkout angezeigt.',
    footer: 'ROYAL JEWELRY — Ein bisschen Luxus für jeden Tag.',
  },

  fr: {
    eyebrow: 'INFORMATIONS DE LIVRAISON',
    title: 'Expédition &',
    accent: 'Livraison',
    description:
      'Toutes les informations utiles concernant la livraison, les frais d’expédition, la préparation et le suivi de votre commande Royal Jewelry.',
    country: 'ZONE DE LIVRAISON',
    countryTitle: 'Nous livrons dans tout le Kosovo.',
    countryText:
      'Royal Jewelry propose actuellement la livraison dans tout le Kosovo. Votre adresse de livraison et vos coordonnées sont demandées lors de la commande.',
    priceTitle: 'Des frais de livraison simples et transparents.',
    standard: 'Livraison standard',
    free: 'Livraison gratuite',
    under: 'Commandes inférieures à 100 €',
    above: 'Commandes de 100 € ou plus',
    amount: '4 €',
    freeAmount: 'GRATUITE',
    threshold: 'Livraison gratuite dès 100 €',
    detailsTitle: 'Tout savoir sur votre livraison',
    detailsSubtitle:
      'Un aperçu clair des étapes après la validation de votre commande.',
    steps: [
      {
        title: 'Préparation de la commande',
        text: 'Après l’enregistrement de votre commande, notre équipe la prépare pour la livraison. Si des informations supplémentaires concernant votre adresse ou la livraison sont nécessaires, nous vous contacterons au numéro de téléphone fourni.',
      },
      {
        title: 'Informations de livraison',
        text: 'Veuillez fournir une adresse de livraison complète et exacte ainsi qu’un numéro de téléphone actif lors de la commande. Cela permet à notre équipe et au service de livraison de coordonner votre commande.',
      },
      {
        title: 'Suivre votre commande',
        text: 'Conservez votre code de commande après votre achat. Vous pouvez l’utiliser avec votre numéro de téléphone sur notre page de suivi pour consulter le dernier statut disponible.',
      },
      {
        title: 'Assistance livraison',
        text: 'Si vous avez une question concernant votre livraison ou si vous avez besoin d’aide avec votre commande, notre service client est disponible via la page de contact.',
      },
    ],
    trackingTitle: 'Votre commande à portée de main.',
    trackingText:
      'Vous avez déjà passé commande ? Consultez son statut avec votre code de commande et votre numéro de téléphone.',
    trackingButton: 'Suivre ma commande',
    contactTitle: 'Besoin d’aide pour votre livraison ?',
    contactText:
      'Notre équipe est à votre disposition pour toute question concernant votre livraison, votre adresse ou votre commande.',
    contactButton: 'Nous contacter',
    note: 'Les frais de livraison définitifs sont affichés lors du paiement avant la confirmation de votre commande.',
    footer: 'ROYAL JEWELRY — Un peu de luxe, chaque jour.',
  },
}

const stepIcons = [PackageCheck, MapPin, Search, MessageCircle]

export default function Shipping() {
  const { language } = useLanguage()
  const lang = (language || 'en').toLowerCase().slice(0, 2)
  const t = translations[lang] || translations.en

  return (
    <main className="min-h-screen overflow-hidden bg-[#F8F6F1] text-[#25231F]">

      {/* HERO */}
      <section className="relative px-5 pb-16 pt-20 sm:px-8 sm:pb-20 sm:pt-28">
        <div className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-[#C6A76A]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-32 h-96 w-96 rounded-full bg-[#D8C8A7]/20 blur-3xl" />

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#C6A76A]/30 bg-white/60 px-4 py-2">
            <Gem size={14} className="text-[#A9874F]" />
            <span className="text-[10px] font-semibold tracking-[0.22em] text-[#927345] sm:text-xs">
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

          <p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-[#77736B] sm:text-base">
            {t.description}
          </p>

          <div className="mx-auto mt-9 h-px w-20 bg-[#C6A76A]" />
        </div>
      </section>

      {/* DELIVERY AREA */}
      <section className="px-5 pb-10 sm:px-8">
        <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-2">
          <div className="flex flex-col justify-center rounded-2xl border border-[#E9E3D8] bg-white p-7 sm:p-9">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F8F6F1] text-[#B3945C]">
              <MapPin size={22} />
            </div>

            <span className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-[#A9874F]">
              {t.country}
            </span>

            <h2 className="font-serif text-2xl leading-snug sm:text-3xl">
              {t.countryTitle}
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#77736B]">
              {t.countryText}
            </p>

            <div className="mt-7 inline-flex items-center gap-2 text-xs font-semibold text-[#927345]">
              <CheckCircle2 size={16} />
              Kosovo
            </div>
          </div>

          {/* DELIVERY PRICING */}
          <div className="rounded-2xl bg-[#25231F] p-7 text-white sm:p-9">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-[#D5B77E]">
              <Truck size={22} />
            </div>

            <span className="mb-3 block text-[10px] font-semibold tracking-[0.2em] text-[#D5B77E]">
              ROYAL JEWELRY
            </span>

            <h2 className="mb-7 font-serif text-2xl leading-snug sm:text-3xl">
              {t.priceTitle}
            </h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <p className="text-sm font-medium">{t.standard}</p>
                  <p className="mt-1 text-xs text-white/50">{t.under}</p>
                </div>

                <span className="font-serif text-3xl text-[#D5B77E]">
                  {t.amount}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">{t.free}</p>
                  <p className="mt-1 text-xs text-white/50">{t.above}</p>
                </div>

                <span className="rounded-full bg-[#C6A76A]/15 px-4 py-2 text-xs font-bold tracking-wider text-[#D5B77E]">
                  {t.freeAmount}
                </span>
              </div>
            </div>

            <div className="mt-7 flex items-center gap-2 rounded-xl border border-[#C6A76A]/30 bg-[#C6A76A]/10 px-4 py-3">
              <CheckCircle2 size={16} className="shrink-0 text-[#D5B77E]" />
              <span className="text-xs text-[#E8DCC5]">
                {t.threshold}
              </span>
            </div>
          </div>
        </div>

        <p className="mx-auto mt-5 max-w-5xl text-center text-xs leading-6 text-[#99948A]">
          {t.note}
        </p>
      </section>

      {/* DELIVERY PROCESS */}
      <section className="px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 text-center">
            <span className="mb-3 block text-[10px] font-semibold tracking-[0.22em] text-[#A9874F]">
              ROYAL JEWELRY
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl">
              {t.detailsTitle}
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#88837A]">
              {t.detailsSubtitle}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {t.steps.map((step, index) => {
              const Icon = stepIcons[index]

              return (
                <article
                  key={step.title}
                  className="group rounded-2xl border border-[#E9E3D8] bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#C6A76A]/50 hover:shadow-[0_18px_45px_rgba(50,40,20,0.06)] sm:p-8"
                >
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F8F6F1] text-[#B3945C] transition-colors group-hover:bg-[#B3945C] group-hover:text-white">
                      <Icon size={21} strokeWidth={1.6} />
                    </div>

                    <span className="font-serif text-3xl text-[#D8C8A7]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl">
                    {step.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[#77736B]">
                    {step.text}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* TRACKING CTA */}
      <section className="px-5 pb-10 sm:px-8">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-[#EDE7DB] px-7 py-12 sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-[#B3945C]/20" />

          <div className="relative flex flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
            <div className="max-w-xl">
              <div className="mb-4 flex items-center justify-center gap-2 text-[#A9874F] md:justify-start">
                <PackageCheck size={19} />
                <span className="text-[10px] font-semibold tracking-[0.2em]">
                  ROYAL JEWELRY TRACKING
                </span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl">
                {t.trackingTitle}
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#77736B]">
                {t.trackingText}
              </p>
            </div>

            <Link
              to="/tracking"
              className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#25231F] px-7 py-4 text-xs font-semibold tracking-wider text-white transition-all hover:bg-[#A9874F]"
            >
              <Search size={16} />
              {t.trackingButton}
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="px-5 pb-20 pt-6 sm:px-8">
        <div className="mx-auto max-w-5xl rounded-3xl bg-white px-7 py-12 text-center shadow-[0_15px_50px_rgba(50,40,20,0.04)] sm:px-12">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F6F1] text-[#B3945C]">
            <MessageCircle size={23} />
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl">
            {t.contactTitle}
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#88837A]">
            {t.contactText}
          </p>

          <Link
            to="/contact"
            className="mt-8 inline-flex items-center gap-3 rounded-full border border-[#C6A76A] px-7 py-4 text-xs font-semibold tracking-wider text-[#927345] transition-all hover:bg-[#25231F] hover:text-white"
          >
            {t.contactButton}
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#E9E3D8] px-5 py-8 text-center sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-3">
          <Gem size={17} className="text-[#B3945C]" />
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#99948A]">
            {t.footer}
          </p>
        </div>
      </footer>
    </main>
  )
}
