
import {
  Gem,
  ShieldCheck,
  ShoppingBag,
  CreditCard,
  Truck,
  RefreshCw,
  FileText,
  Scale,
  ArrowRight,
  ChevronRight
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

const translations = {
  en: {
    eyebrow: 'ROYAL JEWELRY / LEGAL',
    title: 'Terms &',
    accent: 'Conditions',
    description: 'Please read these terms carefully before placing an order. By using our store, you agree to the conditions outlined below.',
    introTitle: 'A clear and trusted shopping experience',
    intro: 'These terms explain the conditions that apply when browsing our website and purchasing products from Royal Jewelry.',
    sections: [
      {
        title: 'Orders & Acceptance',
        text: 'An order is registered after our server verifies product prices and availability. Placing an order does not automatically mean that it has been accepted. Our team may contact you using the details provided to confirm your order and delivery information.',
        icon: ShoppingBag
      },
      {
        title: 'Product Information & Pricing',
        text: 'We make reasonable efforts to display accurate product descriptions, photographs and prices. Product availability and prices may change without prior notice. The final order details and applicable delivery costs will be shown during checkout or order confirmation.',
        icon: Gem
      },
      {
        title: 'Payments',
        text: 'Available payment methods are displayed during checkout. Orders must be paid using one of the payment methods offered by Royal Jewelry. An order may remain pending until payment or order details have been verified.',
        icon: CreditCard
      },
      {
        title: 'Delivery',
        text: 'Delivery options, estimated delivery times and applicable charges are communicated during checkout or order confirmation. Delivery times are estimates and may be affected by circumstances outside our control.',
        icon: Truck
      },
      {
        title: 'Cancellations & Returns',
        text: 'Requests to cancel or return an order must be submitted through our customer service channels. Eligibility, conditions, procedures and applicable deadlines are subject to the store’s published return policy and applicable consumer protection laws.',
        icon: RefreshCw
      },
      {
        title: 'Product Care & Warranty',
        text: 'Customers are encouraged to follow the care instructions provided for each product. Any applicable warranty, guarantee or after-sales service will be communicated with the relevant product or purchase documentation.',
        icon: ShieldCheck
      },
      {
        title: 'Website Use',
        text: 'You agree to use this website lawfully and not to interfere with its security, availability or normal operation. Unauthorized access, fraudulent activity and misuse of the website are prohibited.',
        icon: FileText
      },
      {
        title: 'Business & Legal Information',
        text: 'Royal Jewelry must provide its registered business name, business address, registration details, contact information, applicable warranty conditions and governing law before these terms are treated as final legal terms.',
        icon: Scale
      }
    ],
    contactTitle: 'Need assistance?',
    contactText: 'Have a question about an order or these terms? Our team will be happy to help.',
    contactButton: 'Contact us',
    privacy: 'Privacy policy',
    footer: 'Thank you for choosing Royal Jewelry.',
    badge: 'CUSTOMER INFORMATION'
  },
  de: {
    eyebrow: 'ROYAL JEWELRY / RECHTLICHES',
    title: 'Allgemeine',
    accent: 'Geschäftsbedingungen',
    description: 'Bitte lies diese Bedingungen sorgfältig durch, bevor du eine Bestellung aufgibst. Mit der Nutzung unseres Shops erklärst du dich mit den folgenden Bedingungen einverstanden.',
    introTitle: 'Ein transparentes und vertrauenswürdiges Einkaufserlebnis',
    intro: 'Diese Bedingungen erläutern die Regeln, die beim Besuch unserer Website und beim Kauf von Produkten bei Royal Jewelry gelten.',
    sections: [
      {
        title: 'Bestellungen & Annahme',
        text: 'Eine Bestellung wird registriert, nachdem unser Server die Produktpreise und Verfügbarkeit überprüft hat. Das Absenden einer Bestellung bedeutet nicht automatisch, dass sie angenommen wurde. Unser Team kann dich über die angegebenen Kontaktdaten erreichen, um die Bestellung und Lieferinformationen zu bestätigen.',
        icon: ShoppingBag
      },
      {
        title: 'Produktinformationen & Preise',
        text: 'Wir bemühen uns, genaue Produktbeschreibungen, Bilder und Preise bereitzustellen. Verfügbarkeit und Preise können ohne vorherige Ankündigung geändert werden. Die endgültigen Bestelldaten und Lieferkosten werden während des Bestellvorgangs oder bei der Bestätigung angezeigt.',
        icon: Gem
      },
      {
        title: 'Zahlungen',
        text: 'Die verfügbaren Zahlungsmethoden werden während des Bestellvorgangs angezeigt. Bestellungen müssen mit einer von Royal Jewelry angebotenen Zahlungsmethode bezahlt werden. Eine Bestellung kann ausstehend bleiben, bis die Zahlung oder die Bestelldaten überprüft wurden.',
        icon: CreditCard
      },
      {
        title: 'Lieferung',
        text: 'Lieferoptionen, voraussichtliche Lieferzeiten und anfallende Kosten werden während des Bestellvorgangs oder bei der Bestätigung mitgeteilt. Lieferzeiten sind Schätzungen und können durch Umstände außerhalb unserer Kontrolle beeinflusst werden.',
        icon: Truck
      },
      {
        title: 'Stornierungen & Rückgaben',
        text: 'Anfragen zur Stornierung oder Rückgabe müssen über unsere Kundenservice-Kanäle eingereicht werden. Voraussetzungen, Bedingungen, Verfahren und Fristen richten sich nach der veröffentlichten Rückgaberichtlinie und den geltenden Verbraucherschutzgesetzen.',
        icon: RefreshCw
      },
      {
        title: 'Produktpflege & Garantie',
        text: 'Kunden sollten die Pflegehinweise des jeweiligen Produkts beachten. Eine gegebenenfalls geltende Garantie oder ein Kundendienst wird zusammen mit den entsprechenden Produkt- oder Kaufunterlagen mitgeteilt.',
        icon: ShieldCheck
      },
      {
        title: 'Nutzung der Website',
        text: 'Du verpflichtest dich, diese Website rechtmäßig zu nutzen und ihre Sicherheit, Verfügbarkeit oder ihren normalen Betrieb nicht zu beeinträchtigen. Unbefugter Zugriff, betrügerische Aktivitäten und Missbrauch der Website sind untersagt.',
        icon: FileText
      },
      {
        title: 'Unternehmens- & Rechtsangaben',
        text: 'Royal Jewelry muss den eingetragenen Firmennamen, die Geschäftsadresse, Registrierungsdaten, Kontaktdaten, geltende Garantiebedingungen und das anwendbare Recht angeben, bevor diese Bedingungen als endgültige rechtliche Bedingungen gelten.',
        icon: Scale
      }
    ],
    contactTitle: 'Brauchst du Hilfe?',
    contactText: 'Hast du Fragen zu einer Bestellung oder diesen Bedingungen? Unser Team hilft dir gerne weiter.',
    contactButton: 'Kontaktiere uns',
    privacy: 'Datenschutzerklärung',
    footer: 'Vielen Dank, dass du Royal Jewelry gewählt hast.',
    badge: 'KUNDENINFORMATIONEN'
  },
  fr: {
    eyebrow: 'ROYAL JEWELRY / INFORMATIONS LÉGALES',
    title: 'Conditions',
    accent: 'générales',
    description: 'Veuillez lire attentivement ces conditions avant de passer commande. En utilisant notre boutique, vous acceptez les conditions présentées ci-dessous.',
    introTitle: 'Une expérience d’achat claire et fiable',
    intro: 'Ces conditions expliquent les règles applicables à la navigation sur notre site et à l’achat de produits auprès de Royal Jewelry.',
    sections: [
      {
        title: 'Commandes & acceptation',
        text: 'Une commande est enregistrée après vérification des prix et de la disponibilité des produits par notre serveur. Le passage d’une commande ne signifie pas automatiquement qu’elle est acceptée. Notre équipe peut vous contacter à l’aide des coordonnées fournies afin de confirmer votre commande et les informations de livraison.',
        icon: ShoppingBag
      },
      {
        title: 'Informations sur les produits & prix',
        text: 'Nous faisons de notre mieux pour présenter des descriptions, des photographies et des prix exacts. La disponibilité et les prix peuvent être modifiés sans préavis. Les détails définitifs de la commande et les frais de livraison applicables sont indiqués lors du paiement ou de la confirmation.',
        icon: Gem
      },
      {
        title: 'Paiements',
        text: 'Les moyens de paiement disponibles sont indiqués lors du paiement. Les commandes doivent être réglées avec l’un des moyens proposés par Royal Jewelry. Une commande peut rester en attente jusqu’à la vérification du paiement ou des informations fournies.',
        icon: CreditCard
      },
      {
        title: 'Livraison',
        text: 'Les options de livraison, les délais estimés et les frais applicables sont communiqués lors du paiement ou de la confirmation de la commande. Les délais sont indicatifs et peuvent être affectés par des circonstances indépendantes de notre volonté.',
        icon: Truck
      },
      {
        title: 'Annulations & retours',
        text: 'Les demandes d’annulation ou de retour doivent être adressées à notre service client. Les conditions d’éligibilité, les procédures et les délais applicables sont définis par la politique de retour publiée par la boutique et par les lois relatives à la protection des consommateurs.',
        icon: RefreshCw
      },
      {
        title: 'Entretien & garantie des produits',
        text: 'Les clients sont invités à suivre les conseils d’entretien fournis avec chaque produit. Toute garantie applicable ou tout service après-vente sera communiqué avec les documents relatifs au produit ou à l’achat.',
        icon: ShieldCheck
      },
      {
        title: 'Utilisation du site',
        text: 'Vous vous engagez à utiliser ce site conformément à la loi et à ne pas compromettre sa sécurité, sa disponibilité ou son fonctionnement normal. Tout accès non autorisé, toute activité frauduleuse et toute utilisation abusive du site sont interdits.',
        icon: FileText
      },
      {
        title: 'Informations commerciales & légales',
        text: 'Avant que ces conditions soient considérées comme définitives, Royal Jewelry doit fournir sa dénomination sociale enregistrée, son adresse professionnelle, ses informations d’immatriculation, ses coordonnées, les conditions de garantie applicables et le droit applicable.',
        icon: Scale
      }
    ],
    contactTitle: 'Besoin d’aide ?',
    contactText: 'Une question concernant une commande ou ces conditions ? Notre équipe se tient à votre disposition.',
    contactButton: 'Nous contacter',
    privacy: 'Politique de confidentialité',
    footer: 'Merci d’avoir choisi Royal Jewelry.',
    badge: 'INFORMATIONS CLIENT'
  }
}

export default function Terms() {
  const { language } = useLanguage()
  const lang = (language || 'en').toLowerCase().slice(0, 2)
  const t = translations[lang] || translations.en

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#faf8f4] px-4 pb-20 pt-14 text-[#211e19] sm:px-6 sm:pt-20">
      {/* Decorative background */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-[#c6a574]/10 blur-[100px]" />
      <div className="pointer-events-none absolute right-[-120px] top-[500px] h-72 w-72 rounded-full bg-[#c6a574]/5 blur-[90px]" />

      <div className="relative mx-auto max-w-5xl">
        {/* Hero */}
        <header className="mx-auto mb-14 max-w-2xl text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-[#e8ddcb] bg-[#f3ede3] text-[#b79560]">
            <Gem size={27} strokeWidth={1.4} />
          </div>

          <p className="text-[10px] font-bold uppercase tracking-[3px] text-[#b79560]">
            {t.eyebrow}
          </p>

          <h1 className="mt-5 font-serif text-4xl font-normal tracking-tight sm:text-5xl md:text-6xl">
            {t.title}{' '}
            <em className="font-normal text-[#b79560]">{t.accent}</em>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-[#817b72]">
            {t.description}
          </p>

          <div className="mt-7 inline-flex items-center gap-2 border border-[#e9dfcf] bg-white/70 px-4 py-2.5 text-[9px] font-bold tracking-[1.8px] text-[#987b4d]">
            <ShieldCheck size={14} />
            {t.badge}
          </div>
        </header>

        {/* Intro */}
        <section className="mb-7 flex flex-col gap-5 border border-[#e9e0d2] bg-[#f4efe7] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-[#b79560]">
            <FileText size={24} strokeWidth={1.5} />
          </div>

          <div>
            <h2 className="font-serif text-xl font-normal sm:text-2xl">
              {t.introTitle}
            </h2>
            <p className="mt-2 text-xs leading-7 text-[#817b72] sm:text-sm">
              {t.intro}
            </p>
          </div>
        </section>

        {/* Terms sections */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {t.sections.map((section, index) => {
            const Icon = section.icon

            return (
              <article
                key={section.title}
                className="group relative overflow-hidden border border-[#eae4da] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#d8c6a9] hover:shadow-[0_15px_40px_rgba(42,33,20,0.07)] sm:p-7"
              >
                <div className="mb-7 flex items-center justify-between">
                  <span className="font-serif text-2xl text-[#b5a58e]">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f6f1e9] text-[#b79560] transition-colors group-hover:bg-[#b79560] group-hover:text-white">
                    <Icon size={20} strokeWidth={1.5} />
                  </div>
                </div>

                <h2 className="font-serif text-xl font-normal leading-snug text-[#211e19]">
                  {section.title}
                </h2>

                <p className="mt-3 text-xs leading-7 text-[#817b72] sm:text-[13px]">
                  {section.text}
                </p>

                <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-[#b79560] transition-all duration-300 group-hover:w-full" />
              </article>
            )
          })}
        </section>

        {/* Contact section */}
        <section className="mt-8 flex flex-col gap-6 bg-[#211f1b] p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#d2b47f]/40 text-[#d2b47f]">
            <Gem size={23} strokeWidth={1.4} />
          </div>

          <div className="flex-1">
            <h2 className="font-serif text-xl font-normal">
              {t.contactTitle}
            </h2>
            <p className="mt-2 text-xs leading-6 text-[#c1bbb1]">
              {t.contactText}
            </p>
          </div>

          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center justify-center gap-3 border border-[#b79560] px-5 py-3 text-xs font-semibold text-[#dfc79f] transition-all hover:bg-[#b79560] hover:text-white"
          >
            {t.contactButton}
            <ArrowRight size={16} />
          </Link>
        </section>

        {/* Privacy link */}
        <div className="mt-7 text-center">
          <Link
            to="/privacy"
            className="text-xs text-[#817b72] underline decoration-[#d8c9b2] underline-offset-4 transition-colors hover:text-[#a98753]"
          >
            {t.privacy}
          </Link>
        </div>

        {/* Footer */}
        <footer className="mt-12 flex items-center justify-center gap-4">
          <span className="h-px w-10 bg-[#d9c7a8]" />
          <p className="text-center font-serif text-xs italic text-[#a39b8e]">
            {t.footer}
          </p>
          <span className="h-px w-10 bg-[#d9c7a8]" />
        </footer>
      </div>
    </main>
  )
}
