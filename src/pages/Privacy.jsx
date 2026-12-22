
import {
  Gem,
  ShieldCheck,
  User,
  Database,
  LockKeyhole,
  FileText,
  Cookie,
  Mail,
  ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

const translations = {
  en: {
    eyebrow: 'YOUR PRIVACY MATTERS',
    title: 'Privacy',
    accent: 'Policy',
    description:
      'We respect your privacy and are committed to protecting the personal information you share with us.',
    introTitle: 'Your information,',
    introAccent: 'your trust.',
    intro:
      'This policy explains what information we collect, how we use it, and how we protect it when you visit or make a purchase from Royal Jewelry.',
    sections: [
      {
        icon: User,
        title: 'Information We Collect',
        text: 'When you place an order, we may collect your name, phone number, email address, delivery address, and order details. This information helps us process your purchase and arrange delivery.',
      },
      {
        icon: Database,
        title: 'How We Use Your Information',
        text: 'We use your information to process and confirm orders, communicate with you about purchases, arrange deliveries, provide customer support, and improve our services.',
      },
      {
        icon: LockKeyhole,
        title: 'Data Storage and Security',
        text: 'Your information is stored within the systems used to operate our store. We apply appropriate measures to protect personal information against unauthorized access, loss, or misuse.',
      },
      {
        icon: ShieldCheck,
        title: 'Sharing Your Information',
        text: 'We do not sell your personal information. Information may be shared with delivery providers or service partners only when necessary to complete your order or provide our services.',
      },
      {
        icon: FileText,
        title: 'Your Privacy Rights',
        text: 'Depending on applicable law, you may have the right to request access to, correction of, or deletion of your personal information. You may also contact us with questions about how your data is used.',
      },
      {
        icon: Cookie,
        title: 'Cookies and Website Data',
        text: 'Our website may use cookies or similar technologies to support essential functionality, remember preferences, and understand website usage. You can manage cookies through your browser settings.',
      },
    ],
    contactTitle: 'Questions about your privacy?',
    contactText:
      'Contact our team if you have questions or requests regarding your personal information.',
    contactButton: 'Contact Us',
    terms: 'Terms & Conditions',
    footer:
      'Please review this policy before publishing and complete the legal details applicable to your business.',
    badge: 'PRIVACY & DATA PROTECTION',
  },
  de: {
    eyebrow: 'IHRE PRIVATSPHÄRE IST UNS WICHTIG',
    title: 'Datenschutz',
    accent: 'richtlinie',
    description:
      'Wir respektieren Ihre Privatsphäre und verpflichten uns, Ihre persönlichen Daten zu schützen.',
    introTitle: 'Ihre Daten,',
    introAccent: 'Ihr Vertrauen.',
    intro:
      'Diese Richtlinie erklärt, welche Informationen wir erfassen, wie wir sie verwenden und wie wir sie schützen, wenn Sie Royal Jewelry besuchen oder eine Bestellung aufgeben.',
    sections: [
      {
        icon: User,
        title: 'Erhobene Informationen',
        text: 'Bei einer Bestellung können wir Ihren Namen, Ihre Telefonnummer, E-Mail-Adresse, Lieferadresse und Bestelldaten erfassen. Diese Informationen benötigen wir zur Bearbeitung und Zustellung Ihrer Bestellung.',
      },
      {
        icon: Database,
        title: 'Verwendung Ihrer Daten',
        text: 'Wir verwenden Ihre Daten zur Bearbeitung und Bestätigung von Bestellungen, zur Kommunikation mit Ihnen, zur Organisation der Lieferung, für den Kundenservice und zur Verbesserung unserer Dienstleistungen.',
      },
      {
        icon: LockKeyhole,
        title: 'Datenspeicherung und Sicherheit',
        text: 'Ihre Informationen werden in den Systemen unseres Shops gespeichert. Wir treffen angemessene Maßnahmen, um personenbezogene Daten vor unbefugtem Zugriff, Verlust und Missbrauch zu schützen.',
      },
      {
        icon: ShieldCheck,
        title: 'Weitergabe von Informationen',
        text: 'Wir verkaufen Ihre persönlichen Daten nicht. Eine Weitergabe an Lieferdienste oder Dienstleistungspartner erfolgt nur, wenn dies zur Abwicklung Ihrer Bestellung oder zur Erbringung unserer Dienstleistungen erforderlich ist.',
      },
      {
        icon: FileText,
        title: 'Ihre Datenschutzrechte',
        text: 'Je nach geltendem Recht können Sie das Recht haben, Auskunft über Ihre Daten zu erhalten sowie deren Berichtigung oder Löschung zu verlangen. Bei Fragen zur Datenverarbeitung können Sie uns kontaktieren.',
      },
      {
        icon: Cookie,
        title: 'Cookies und Website-Daten',
        text: 'Unsere Website kann Cookies oder ähnliche Technologien verwenden, um grundlegende Funktionen bereitzustellen, Einstellungen zu speichern und die Nutzung der Website zu verstehen. Cookies können Sie über Ihre Browsereinstellungen verwalten.',
      },
    ],
    contactTitle: 'Fragen zum Datenschutz?',
    contactText:
      'Kontaktieren Sie unser Team bei Fragen oder Anliegen zu Ihren persönlichen Daten.',
    contactButton: 'Kontaktieren Sie uns',
    terms: 'Allgemeine Geschäftsbedingungen',
    footer:
      'Bitte prüfen Sie diese Richtlinie vor der Veröffentlichung und ergänzen Sie die für Ihr Unternehmen erforderlichen rechtlichen Angaben.',
    badge: 'DATENSCHUTZ',
  },
  fr: {
    eyebrow: 'VOTRE VIE PRIVÉE COMPTE',
    title: 'Politique de',
    accent: 'confidentialité',
    description:
      'Nous respectons votre vie privée et nous engageons à protéger les informations personnelles que vous partagez avec nous.',
    introTitle: 'Vos données,',
    introAccent: 'votre confiance.',
    intro:
      'Cette politique explique quelles informations nous collectons, comment nous les utilisons et comment nous les protégeons lorsque vous visitez Royal Jewelry ou passez une commande.',
    sections: [
      {
        icon: User,
        title: 'Informations collectées',
        text: 'Lorsque vous passez une commande, nous pouvons collecter votre nom, numéro de téléphone, adresse e-mail, adresse de livraison et détails de commande. Ces informations nous permettent de traiter et de livrer votre achat.',
      },
      {
        icon: Database,
        title: 'Utilisation de vos informations',
        text: 'Nous utilisons vos informations pour traiter et confirmer les commandes, communiquer avec vous, organiser les livraisons, assurer le service client et améliorer nos services.',
      },
      {
        icon: LockKeyhole,
        title: 'Stockage et sécurité des données',
        text: 'Vos informations sont conservées dans les systèmes utilisés pour gérer notre boutique. Nous appliquons des mesures appropriées afin de protéger vos données contre tout accès non autorisé, perte ou utilisation abusive.',
      },
      {
        icon: ShieldCheck,
        title: 'Partage de vos informations',
        text: 'Nous ne vendons pas vos informations personnelles. Elles peuvent être partagées avec les services de livraison ou nos partenaires uniquement lorsque cela est nécessaire pour traiter votre commande ou fournir nos services.',
      },
      {
        icon: FileText,
        title: 'Vos droits en matière de confidentialité',
        text: 'Selon la législation applicable, vous pouvez avoir le droit de demander l’accès à vos données personnelles, leur rectification ou leur suppression. Vous pouvez également nous contacter pour toute question concernant leur utilisation.',
      },
      {
        icon: Cookie,
        title: 'Cookies et données du site',
        text: 'Notre site peut utiliser des cookies ou des technologies similaires pour assurer son fonctionnement, mémoriser vos préférences et comprendre son utilisation. Vous pouvez gérer les cookies dans les paramètres de votre navigateur.',
      },
    ],
    contactTitle: 'Des questions sur votre confidentialité ?',
    contactText:
      'Contactez notre équipe pour toute question ou demande concernant vos informations personnelles.',
    contactButton: 'Nous contacter',
    terms: 'Conditions générales',
    footer:
      'Veuillez vérifier cette politique avant sa publication et compléter les informations légales applicables à votre entreprise.',
    badge: 'CONFIDENTIALITÉ ET PROTECTION DES DONNÉES',
  },
}

export default function Privacy() {
  const { language } = useLanguage()
  const lang = (language || 'en').toLowerCase().slice(0, 2)
  const t = translations[lang] || translations.en

  return (
    <main className="min-h-screen overflow-hidden bg-[#F8F6F1] text-[#25231F]">
      {/* Hero */}
      <section className="relative px-5 pb-16 pt-20 sm:px-8 lg:pb-24 lg:pt-28">
        <div className="pointer-events-none absolute -right-32 -top-20 h-96 w-96 rounded-full bg-[#C6A76A]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-32 h-80 w-80 rounded-full bg-[#D8C8A7]/20 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#C6A76A]/30 bg-white/60 px-4 py-2">
            <Gem size={14} className="text-[#A9874F]" />
            <span className="text-[10px] font-semibold tracking-[0.22em] text-[#927345] sm:text-xs">
              {t.eyebrow}
            </span>
          </div>

          <h1 className="font-serif text-5xl font-medium tracking-tight sm:text-6xl lg:text-7xl">
            {t.title}{' '}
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

      {/* Introduction */}
      <section className="px-5 pb-14 sm:px-8">
        <div className="mx-auto grid max-w-5xl gap-8 rounded-2xl border border-[#E9E3D8] bg-white p-7 shadow-[0_15px_50px_rgba(50,40,20,0.04)] sm:p-10 md:grid-cols-[1fr_2fr] md:items-center">
          <div>
            <span className="mb-3 block text-[10px] font-semibold tracking-[0.2em] text-[#B3945C]">
              ROYAL JEWELRY
            </span>
            <h2 className="font-serif text-3xl leading-tight sm:text-4xl">
              {t.introTitle}
              <br />
              <span className="italic text-[#B3945C]">{t.introAccent}</span>
            </h2>
          </div>

          <div className="flex gap-4">
            <div className="hidden h-auto w-px shrink-0 bg-[#D8C8A7] md:block" />
            <p className="text-sm leading-8 text-[#77736B] sm:text-base">
              {t.intro}
            </p>
          </div>
        </div>
      </section>

      {/* Privacy sections */}
      <section className="px-5 pb-20 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 flex items-center gap-3">
            <ShieldCheck className="text-[#B3945C]" size={20} />
            <span className="text-xs font-semibold tracking-[0.2em] text-[#82745D]">
              {t.badge}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {t.sections.map((section, index) => {
              const Icon = section.icon

              return (
                <article
                  key={section.title}
                  className="group rounded-2xl border border-[#E9E3D8] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#C6A76A]/50 hover:shadow-[0_18px_45px_rgba(50,40,20,0.07)] sm:p-8"
                >
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F8F6F1] text-[#B3945C] transition-colors group-hover:bg-[#B3945C] group-hover:text-white">
                      <Icon size={21} strokeWidth={1.6} />
                    </div>
                    <span className="font-serif text-2xl text-[#D8C8A7]">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3 className="mb-3 font-serif text-xl font-medium sm:text-2xl">
                    {section.title}
                  </h3>

                  <p className="text-sm leading-7 text-[#77736B]">
                    {section.text}
                  </p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="px-5 pb-20 sm:px-8">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-2xl bg-[#25231F] px-7 py-12 text-center text-white sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-[#C6A76A]/20" />
          <div className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full border border-[#C6A76A]/20" />

          <div className="relative">
            <Gem className="mx-auto mb-5 text-[#C6A76A]" size={28} />
            <h2 className="font-serif text-3xl sm:text-4xl">
              {t.contactTitle}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/60">
              {t.contactText}
            </p>

            <Link
              to="/contact"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#C6A76A] px-7 py-3.5 text-xs font-semibold tracking-wider text-[#25231F] transition-all hover:bg-[#D8C8A7]"
            >
              {t.contactButton}
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer links */}
      <footer className="border-t border-[#E9E3D8] px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <p className="max-w-xl text-xs leading-6 text-[#99948A]">
            {t.footer}
          </p>

          <Link
            to="/terms"
            className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-[#927345] transition-colors hover:text-[#25231F]"
          >
            {t.terms}
            <ArrowRight size={14} />
          </Link>
        </div>
      </footer>
    </main>
  )
}
