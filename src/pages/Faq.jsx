
import { useMemo, useState } from 'react'
import {
  Gem,
  Search,
  Plus,
  Minus,
  ShoppingBag,
  CreditCard,
  Truck,
  RefreshCcw,
  ShieldCheck,
  MessageCircle,
  ArrowRight,
  HelpCircle,
  Mail,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

const translations = {
  en: {
    eyebrow: 'WE ARE HERE TO HELP',
    title: 'Frequently',
    accent: 'Asked Questions',
    description:
      'Everything you need to know about shopping with Royal Jewelry. Find quick answers to the most common questions.',
    search: 'Search for a question...',
    all: 'All questions',
    categories: [
      { id: 'orders', label: 'Orders', icon: ShoppingBag },
      { id: 'payments', label: 'Payments', icon: CreditCard },
      { id: 'shipping', label: 'Shipping', icon: Truck },
      { id: 'products', label: 'Products', icon: Gem },
      { id: 'returns', label: 'Returns', icon: RefreshCcw },
    ],
    questions: [
      {
        category: 'orders',
        q: 'How can I place an order?',
        a: 'Browse our jewelry collection, select the product you love, choose the available options, and add it to your cart. Continue to checkout, enter your delivery information, and confirm your order.',
      },
      {
        category: 'orders',
        q: 'Can I change or cancel my order?',
        a: 'If you need to change or cancel an order, contact our customer service as soon as possible. Changes may not be possible once an order has been processed or dispatched.',
      },
      {
        category: 'orders',
        q: 'How can I track my order?',
        a: 'When tracking information is available, you can use the order tracking page on our website. Enter the requested order details to check the latest available status.',
      },
      {
        category: 'orders',
        q: 'Will I receive an order confirmation?',
        a: 'Order confirmation details are provided through the contact information submitted during checkout. If you have not received confirmation, please contact our team.',
      },
      {
        category: 'payments',
        q: 'Which payment methods are available?',
        a: 'Available payment methods are displayed during checkout. The options may vary depending on the order and the payment services currently supported by the store.',
      },
      {
        category: 'payments',
        q: 'Is online payment secure?',
        a: 'Online payments are handled through the payment services made available at checkout. Always verify that you are using the official Royal Jewelry website before entering payment information.',
      },
      {
        category: 'payments',
        q: 'When will I be charged?',
        a: 'The timing of payment depends on the payment method you select. Follow the instructions displayed during checkout and in your payment confirmation.',
      },
      {
        category: 'shipping',
        q: 'Where do you deliver?',
        a: 'Our current delivery availability is displayed during checkout. If your location is not available, contact our team to ask about possible delivery options.',
      },
      {
        category: 'shipping',
        q: 'How much does delivery cost?',
        a: 'Delivery costs are calculated or displayed during checkout before you confirm your order. Any applicable delivery fees should be visible before payment or order confirmation.',
      },
      {
        category: 'shipping',
        q: 'How long does delivery take?',
        a: 'Delivery time can depend on your location, product availability, and the delivery service. Any available estimated delivery information will be shared during the ordering process.',
      },
      {
        category: 'shipping',
        q: 'What if my order arrives damaged?',
        a: 'Please contact us as soon as possible and include your order details and clear photos of the damaged item and packaging. Our team will review your request.',
      },
      {
        category: 'products',
        q: 'Are the product images accurate?',
        a: 'We aim to display clear and accurate product images and descriptions. However, slight differences in color or appearance may occur due to lighting and screen settings.',
      },
      {
        category: 'products',
        q: 'How do I choose the right product?',
        a: 'Review the product description, images, and any available specifications on the product page. If you need additional information, our customer service team can help.',
      },
      {
        category: 'products',
        q: 'Are your products available in stock?',
        a: 'Product availability is shown on the website where stock information is provided. Availability may change, so we recommend confirming your order as soon as you are ready.',
      },
      {
        category: 'returns',
        q: 'Can I return or exchange a product?',
        a: 'Return and exchange requests are subject to the store’s applicable return policy and consumer protection rules. Please contact our team before sending an item back.',
      },
      {
        category: 'returns',
        q: 'What should I do if I receive the wrong item?',
        a: 'Contact our customer service with your order number and a description of the issue. Photos of the received item can help us review your request more quickly.',
      },
      {
        category: 'returns',
        q: 'How can I request a refund?',
        a: 'Contact our team with your order details and the reason for your request. Refund eligibility and processing depend on the applicable policy and original payment method.',
      },
    ],
    noResults: 'No questions found',
    noResultsText: 'Try another search or select a different category.',
    clear: 'Clear search',
    helpTitle: 'Still have questions?',
    helpText:
      'Our team is happy to help you with anything you need. Send us a message and we will get back to you.',
    contact: 'Contact our team',
    footer: 'ROYAL JEWELRY — A little luxury, every day.',
    count: 'questions',
  },

  de: {
    eyebrow: 'WIR SIND FÜR SIE DA',
    title: 'Häufig',
    accent: 'gestellte Fragen',
    description:
      'Alles, was Sie über Ihren Einkauf bei Royal Jewelry wissen müssen. Hier finden Sie Antworten auf häufige Fragen.',
    search: 'Nach einer Frage suchen...',
    all: 'Alle Fragen',
    categories: [
      { id: 'orders', label: 'Bestellungen', icon: ShoppingBag },
      { id: 'payments', label: 'Zahlungen', icon: CreditCard },
      { id: 'shipping', label: 'Versand', icon: Truck },
      { id: 'products', label: 'Produkte', icon: Gem },
      { id: 'returns', label: 'Rückgabe', icon: RefreshCcw },
    ],
    questions: [
      {
        category: 'orders',
        q: 'Wie kann ich eine Bestellung aufgeben?',
        a: 'Durchstöbern Sie unsere Schmuckkollektion, wählen Sie Ihr Lieblingsprodukt und legen Sie es in den Warenkorb. Gehen Sie anschließend zur Kasse, geben Sie Ihre Lieferdaten ein und bestätigen Sie Ihre Bestellung.',
      },
      {
        category: 'orders',
        q: 'Kann ich meine Bestellung ändern oder stornieren?',
        a: 'Wenn Sie eine Bestellung ändern oder stornieren möchten, kontaktieren Sie unseren Kundenservice so schnell wie möglich. Nach der Bearbeitung oder dem Versand sind Änderungen möglicherweise nicht mehr möglich.',
      },
      {
        category: 'orders',
        q: 'Wie kann ich meine Bestellung verfolgen?',
        a: 'Wenn Tracking-Informationen verfügbar sind, können Sie die Sendungsverfolgung auf unserer Website nutzen. Geben Sie die angeforderten Bestelldaten ein, um den aktuellen Status zu sehen.',
      },
      {
        category: 'orders',
        q: 'Erhalte ich eine Bestellbestätigung?',
        a: 'Informationen zur Bestellbestätigung werden über die beim Checkout angegebenen Kontaktdaten bereitgestellt. Wenn Sie keine Bestätigung erhalten haben, kontaktieren Sie bitte unser Team.',
      },
      {
        category: 'payments',
        q: 'Welche Zahlungsmethoden sind verfügbar?',
        a: 'Die verfügbaren Zahlungsmethoden werden während des Bestellvorgangs angezeigt. Die Optionen können je nach Bestellung und den vom Shop unterstützten Zahlungsdiensten variieren.',
      },
      {
        category: 'payments',
        q: 'Sind Online-Zahlungen sicher?',
        a: 'Online-Zahlungen werden über die beim Checkout angebotenen Zahlungsdienste abgewickelt. Vergewissern Sie sich vor der Eingabe Ihrer Zahlungsdaten, dass Sie die offizielle Website von Royal Jewelry nutzen.',
      },
      {
        category: 'payments',
        q: 'Wann wird meine Zahlung abgebucht?',
        a: 'Der Zeitpunkt der Zahlung hängt von der gewählten Zahlungsmethode ab. Beachten Sie die Hinweise während des Bestellvorgangs und in Ihrer Zahlungsbestätigung.',
      },
      {
        category: 'shipping',
        q: 'Wohin liefern Sie?',
        a: 'Die aktuell verfügbaren Liefergebiete werden während des Bestellvorgangs angezeigt. Wenn Ihr Standort nicht verfügbar ist, kontaktieren Sie uns bitte bezüglich möglicher Lieferoptionen.',
      },
      {
        category: 'shipping',
        q: 'Wie viel kostet der Versand?',
        a: 'Die Versandkosten werden vor der Bestellbestätigung während des Checkouts angezeigt oder berechnet. Alle anfallenden Liefergebühren sollten vor Abschluss der Bestellung sichtbar sein.',
      },
      {
        category: 'shipping',
        q: 'Wie lange dauert die Lieferung?',
        a: 'Die Lieferzeit hängt von Ihrem Standort, der Produktverfügbarkeit und dem Versanddienst ab. Verfügbare Informationen zur voraussichtlichen Lieferzeit werden während der Bestellung mitgeteilt.',
      },
      {
        category: 'shipping',
        q: 'Was kann ich tun, wenn meine Bestellung beschädigt ankommt?',
        a: 'Kontaktieren Sie uns so schnell wie möglich und senden Sie Ihre Bestelldaten sowie deutliche Fotos des beschädigten Produkts und der Verpackung. Unser Team wird Ihre Anfrage prüfen.',
      },
      {
        category: 'products',
        q: 'Sind die Produktbilder originalgetreu?',
        a: 'Wir bemühen uns, klare und genaue Produktbilder und Beschreibungen bereitzustellen. Leichte Unterschiede bei Farben oder Aussehen können durch Beleuchtung und Bildschirmeinstellungen entstehen.',
      },
      {
        category: 'products',
        q: 'Wie finde ich das passende Produkt?',
        a: 'Lesen Sie die Produktbeschreibung und prüfen Sie die Bilder sowie die verfügbaren Angaben auf der Produktseite. Bei weiteren Fragen hilft Ihnen unser Kundenservice gerne weiter.',
      },
      {
        category: 'products',
        q: 'Sind alle Produkte auf Lager?',
        a: 'Die Verfügbarkeit wird auf der Website angezeigt, sofern entsprechende Lagerinformationen vorhanden sind. Da sich Bestände ändern können, empfehlen wir eine zeitnahe Bestellung.',
      },
      {
        category: 'returns',
        q: 'Kann ich ein Produkt zurückgeben oder umtauschen?',
        a: 'Rückgabe- und Umtauschanfragen richten sich nach den geltenden Rückgabebedingungen des Shops und den anwendbaren Verbraucherschutzbestimmungen. Kontaktieren Sie uns bitte vor der Rücksendung.',
      },
      {
        category: 'returns',
        q: 'Was mache ich, wenn ich den falschen Artikel erhalte?',
        a: 'Kontaktieren Sie unseren Kundenservice mit Ihrer Bestellnummer und einer Beschreibung des Problems. Fotos des erhaltenen Artikels können die Bearbeitung erleichtern.',
      },
      {
        category: 'returns',
        q: 'Wie kann ich eine Rückerstattung beantragen?',
        a: 'Kontaktieren Sie unser Team mit Ihren Bestelldaten und dem Grund Ihrer Anfrage. Die Möglichkeit und Bearbeitung einer Rückerstattung hängen von den geltenden Bedingungen und der ursprünglichen Zahlungsmethode ab.',
      },
    ],
    noResults: 'Keine Fragen gefunden',
    noResultsText: 'Versuchen Sie eine andere Suche oder wählen Sie eine andere Kategorie.',
    clear: 'Suche löschen',
    helpTitle: 'Noch Fragen?',
    helpText:
      'Unser Team hilft Ihnen gerne weiter. Senden Sie uns eine Nachricht und wir melden uns bei Ihnen.',
    contact: 'Kontaktieren Sie uns',
    footer: 'ROYAL JEWELRY — Ein bisschen Luxus für jeden Tag.',
    count: 'Fragen',
  },

  fr: {
    eyebrow: 'NOUS SOMMES LÀ POUR VOUS',
    title: 'Questions',
    accent: 'fréquentes',
    description:
      'Tout ce que vous devez savoir sur vos achats chez Royal Jewelry. Retrouvez rapidement les réponses aux questions les plus fréquentes.',
    search: 'Rechercher une question...',
    all: 'Toutes les questions',
    categories: [
      { id: 'orders', label: 'Commandes', icon: ShoppingBag },
      { id: 'payments', label: 'Paiements', icon: CreditCard },
      { id: 'shipping', label: 'Livraison', icon: Truck },
      { id: 'products', label: 'Produits', icon: Gem },
      { id: 'returns', label: 'Retours', icon: RefreshCcw },
    ],
    questions: [
      {
        category: 'orders',
        q: 'Comment passer une commande ?',
        a: 'Parcourez notre collection de bijoux, choisissez votre article préféré et ajoutez-le à votre panier. Passez ensuite à la caisse, renseignez vos informations de livraison et confirmez votre commande.',
      },
      {
        category: 'orders',
        q: 'Puis-je modifier ou annuler ma commande ?',
        a: 'Si vous souhaitez modifier ou annuler une commande, contactez notre service client dès que possible. Les modifications peuvent ne plus être possibles une fois la commande traitée ou expédiée.',
      },
      {
        category: 'orders',
        q: 'Comment suivre ma commande ?',
        a: 'Lorsque les informations de suivi sont disponibles, vous pouvez utiliser la page de suivi sur notre site. Saisissez les informations demandées pour consulter le dernier statut disponible.',
      },
      {
        category: 'orders',
        q: 'Vais-je recevoir une confirmation de commande ?',
        a: 'Les informations de confirmation sont communiquées via les coordonnées fournies lors de la commande. Si vous ne recevez pas de confirmation, veuillez contacter notre équipe.',
      },
      {
        category: 'payments',
        q: 'Quels moyens de paiement sont disponibles ?',
        a: 'Les moyens de paiement disponibles sont affichés lors du passage en caisse. Les options peuvent varier selon la commande et les services de paiement pris en charge par la boutique.',
      },
      {
        category: 'payments',
        q: 'Le paiement en ligne est-il sécurisé ?',
        a: 'Les paiements en ligne sont traités par les services de paiement proposés lors du passage en caisse. Vérifiez toujours que vous utilisez le site officiel de Royal Jewelry avant de saisir vos informations de paiement.',
      },
      {
        category: 'payments',
        q: 'Quand serai-je débité ?',
        a: 'Le moment du paiement dépend du moyen de paiement choisi. Suivez les instructions affichées lors de la commande et dans votre confirmation de paiement.',
      },
      {
        category: 'shipping',
        q: 'Dans quelles régions livrez-vous ?',
        a: 'Les zones de livraison actuellement disponibles sont indiquées lors du passage en caisse. Si votre adresse n’est pas disponible, contactez notre équipe pour connaître les possibilités.',
      },
      {
        category: 'shipping',
        q: 'Combien coûte la livraison ?',
        a: 'Les frais de livraison sont calculés ou affichés lors du passage en caisse, avant la confirmation de votre commande. Tous les frais applicables doivent être visibles avant la validation.',
      },
      {
        category: 'shipping',
        q: 'Quels sont les délais de livraison ?',
        a: 'Les délais dépendent de votre localisation, de la disponibilité du produit et du service de livraison. Toute estimation disponible vous sera communiquée lors de la commande.',
      },
      {
        category: 'shipping',
        q: 'Que faire si ma commande arrive endommagée ?',
        a: 'Contactez-nous dès que possible en indiquant les détails de votre commande et en joignant des photos claires de l’article et de son emballage. Notre équipe examinera votre demande.',
      },
      {
        category: 'products',
        q: 'Les photos des produits sont-elles fidèles ?',
        a: 'Nous faisons de notre mieux pour présenter des photos et descriptions précises. De légères différences de couleur ou d’apparence peuvent toutefois être dues à l’éclairage et aux paramètres de votre écran.',
      },
      {
        category: 'products',
        q: 'Comment choisir le bon produit ?',
        a: 'Consultez la description, les images et les caractéristiques disponibles sur la page du produit. Si vous avez besoin de renseignements supplémentaires, notre service client peut vous aider.',
      },
      {
        category: 'products',
        q: 'Les produits sont-ils disponibles en stock ?',
        a: 'La disponibilité est indiquée sur le site lorsque les informations de stock sont disponibles. Les stocks pouvant évoluer, nous vous recommandons de confirmer votre commande dès que possible.',
      },
      {
        category: 'returns',
        q: 'Puis-je retourner ou échanger un produit ?',
        a: 'Les demandes de retour et d’échange sont soumises à la politique de retour applicable de la boutique et aux règles de protection des consommateurs. Veuillez nous contacter avant de renvoyer un article.',
      },
      {
        category: 'returns',
        q: 'Que faire si je reçois le mauvais article ?',
        a: 'Contactez notre service client en indiquant votre numéro de commande et en décrivant le problème. Des photos de l’article reçu peuvent faciliter le traitement de votre demande.',
      },
      {
        category: 'returns',
        q: 'Comment demander un remboursement ?',
        a: 'Contactez notre équipe en indiquant les détails de votre commande et le motif de votre demande. L’éligibilité et le traitement du remboursement dépendent de la politique applicable et du moyen de paiement initial.',
      },
    ],
    noResults: 'Aucune question trouvée',
    noResultsText: 'Essayez une autre recherche ou sélectionnez une autre catégorie.',
    clear: 'Effacer la recherche',
    helpTitle: 'Vous avez encore des questions ?',
    helpText:
      'Notre équipe est à votre disposition. Envoyez-nous un message et nous vous répondrons dès que possible.',
    contact: 'Contacter notre équipe',
    footer: 'ROYAL JEWELRY — Un peu de luxe, chaque jour.',
    count: 'questions',
  },
}

export default function FAQ() {
  const { language } = useLanguage()
  const lang = (language || 'en').toLowerCase().slice(0, 2)
  const t = translations[lang] || translations.en

  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [openQuestion, setOpenQuestion] = useState(0)

  const filteredQuestions = useMemo(() => {
    const query = search.trim().toLowerCase()

    return t.questions.filter(item => {
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory

      const matchesSearch =
        !query ||
        item.q.toLowerCase().includes(query) ||
        item.a.toLowerCase().includes(query)

      return matchesCategory && matchesSearch
    })
  }, [t, activeCategory, search])

  function selectCategory(category) {
    setActiveCategory(category)
    setOpenQuestion(0)
  }

  function toggleQuestion(index) {
    setOpenQuestion(current => (current === index ? -1 : index))
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#F8F6F1] text-[#25231F]">

      {/* HERO */}
      <section className="relative px-5 pb-14 pt-20 sm:px-8 sm:pb-20 sm:pt-28">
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

      {/* SEARCH */}
      <section className="relative z-10 px-5 sm:px-8">
        <div className="mx-auto max-w-2xl">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-[#B3945C]"
            />

            <input
              type="search"
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                setOpenQuestion(0)
              }}
              placeholder={t.search}
              aria-label={t.search}
              className="w-full rounded-2xl border border-[#E9E3D8] bg-white py-5 pl-14 pr-5 text-sm shadow-[0_15px_40px_rgba(50,40,20,0.05)] outline-none transition-all placeholder:text-[#AAA398] focus:border-[#B3945C] focus:ring-4 focus:ring-[#C6A76A]/10"
            />
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="px-5 pb-12 pt-10 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => selectCategory('all')}
              className={`rounded-full border px-5 py-3 text-xs font-semibold transition-all ${
                activeCategory === 'all'
                  ? 'border-[#25231F] bg-[#25231F] text-white shadow-lg'
                  : 'border-[#E4DED2] bg-white text-[#77736B] hover:border-[#B3945C] hover:text-[#927345]'
              }`}
            >
              {t.all}
            </button>

            {t.categories.map(category => {
              const Icon = category.icon
              const active = activeCategory === category.id

              return (
                <button
                  type="button"
                  key={category.id}
                  onClick={() => selectCategory(category.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-xs font-semibold transition-all ${
                    active
                      ? 'border-[#25231F] bg-[#25231F] text-white shadow-lg'
                      : 'border-[#E4DED2] bg-white text-[#77736B] hover:border-[#B3945C] hover:text-[#927345]'
                  }`}
                >
                  <Icon size={15} />
                  {category.label}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* QUESTIONS */}
      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <HelpCircle size={17} className="text-[#B3945C]" />
              <span className="text-xs font-semibold tracking-wide text-[#77736B]">
                {filteredQuestions.length} {t.count}
              </span>
            </div>

            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="text-xs font-semibold text-[#A9874F] underline underline-offset-4 hover:text-[#25231F]"
              >
                {t.clear}
              </button>
            )}
          </div>

          {filteredQuestions.length > 0 ? (
            <div className="space-y-3">
              {filteredQuestions.map((item, index) => {
                const isOpen = openQuestion === index

                return (
                  <article
                    key={`${item.category}-${item.q}`}
                    className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                      isOpen
                        ? 'border-[#C6A76A]/60 shadow-[0_15px_40px_rgba(50,40,20,0.06)]'
                        : 'border-[#E9E3D8] hover:border-[#C6A76A]/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleQuestion(index)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-5 px-5 py-6 text-left sm:px-7"
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-full font-serif text-sm sm:flex ${
                            isOpen
                              ? 'bg-[#B3945C] text-white'
                              : 'bg-[#F8F6F1] text-[#B3945C]'
                          }`}
                        >
                          {String(index + 1).padStart(2, '0')}
                        </span>

                        <span
                          className={`text-sm font-semibold leading-6 sm:text-base ${
                            isOpen ? 'text-[#A9874F]' : 'text-[#37342E]'
                          }`}
                        >
                          {item.q}
                        </span>
                      </div>

                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all ${
                          isOpen
                            ? 'rotate-180 bg-[#25231F] text-white'
                            : 'bg-[#F8F6F1] text-[#A9874F]'
                        }`}
                      >
                        {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                      </span>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="border-t border-[#F0ECE4] px-5 pb-7 pt-5 sm:px-7">
                          <p className="pl-0 text-sm leading-8 text-[#77736B] sm:pl-[52px]">
                            {item.a}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E9E3D8] bg-white px-6 py-16 text-center">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F8F6F1] text-[#B3945C]">
                <Search size={25} />
              </div>

              <h3 className="font-serif text-2xl">{t.noResults}</h3>
              <p className="mt-3 text-sm leading-7 text-[#88837A]">
                {t.noResultsText}
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setActiveCategory('all')
                }}
                className="mt-6 text-xs font-semibold text-[#A9874F] underline underline-offset-4"
              >
                {t.clear}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="px-5 pb-20 sm:px-8">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-[#25231F] px-7 py-14 text-center text-white sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-[#C6A76A]/20" />
          <div className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full border border-[#C6A76A]/20" />

          <div className="relative">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A76A]/40 text-[#C6A76A]">
              <Sparkles size={24} />
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl">
              {t.helpTitle}
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/60">
              {t.helpText}
            </p>

            <Link
              to="/contact"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#C6A76A] px-7 py-4 text-xs font-semibold tracking-wider text-[#25231F] transition-all hover:bg-[#D8C8A7]"
            >
              <Mail size={15} />
              {t.contact}
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#E9E3D8] px-5 py-8 text-center sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-3">
          <Gem size={17} className="text-[#B3945C]" />
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#99948A]">
            {t.footer}
          </p>
        </div>
      </footer>
    </main>
  )
}
