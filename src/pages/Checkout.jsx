
import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Landmark,
  LockKeyhole,
  LoaderCircle,
  ShieldCheck,
  Truck,
  PackageCheck
} from 'lucide-react'
import { Link } from 'react-router-dom'

import { useStore } from '../context/StoreContext'
import { formatPrice } from '../data/products'
import OrderTotals from '../components/cart/OrderTotals'
import { useToast } from '../context/ToastContext'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { normalizeProductConfiguration } from '../lib/productConfiguration'

const FREE_SHIPPING_LIMIT = 100

const defaultPaymentOptions = {
  cashOnDelivery: { enabled: true },
  bankTransfer: {
    enabled: false,
    bankName: '',
    accountName: '',
    iban: '',
    bic: ''
  },
  card: { enabled: false }
}

const translations = {
  en: {
    eyebrow: 'ROYAL JEWELRY / CHECKOUT',
    title: 'Complete your',
    titleAccent: 'order',
    subtitle: 'Almost yours. Just a few details before we prepare your order.',
    delivery: 'Delivery information',
    payment: 'Payment method',
    fullName: 'Full name',
    phone: 'Phone number',
    email: 'Email address',
    emailRequired: 'Enter your email address so we can send your order confirmation.',
    city: 'City',
    address: 'Full address',
    note: 'Order note',
    namePlaceholder: 'Your full name',
    phonePlaceholder: '+383 ...',
    emailPlaceholder: 'email@example.com',
    cityPlaceholder: 'Your city',
    addressPlaceholder: 'Street and house number',
    notePlaceholder: 'Additional details (optional)',
    required: 'Required',
    optional: 'Optional',
    cod: 'Cash on delivery',
    codDescription: 'Pay when your order arrives.',
    card: 'Bank card',
    cardDescription: 'Secure Visa / Mastercard payment via Paysera.',
    cardUnavailable: 'Available once Paysera is configured.',
    bank: 'Bank transfer',
    bankDescription: 'Transfer the payment directly to our bank account.',
    bankUnavailable: 'Available once bank details are configured.',
    bankDetails: 'Bank transfer details',
    bankHolder: 'Account holder',
    iban: 'IBAN',
    bic: 'BIC / SWIFT',
    reference: 'Payment reference',
    referenceDescription: 'Your order number will be used as the payment reference.',
    summary: 'Your order',
    quantity: 'Quantity',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    total: 'Total',
    free: 'Free',
    freeShipping: 'Free shipping',
    freeShippingRemaining: 'Add {amount} more to unlock free shipping.',
    freeShippingUnlocked: 'Congratulations! You have unlocked free shipping.',
    confirm: 'Place order',
    processing: 'Processing order',
    secure: 'Secure checkout',
    privacy: 'Your order is sent securely to our server. Product prices and stock are verified before confirmation.',
    empty: 'Your cart is empty',
    emptyDescription: 'Add something beautiful to your cart before checking out.',
    shop: 'Explore collection',
    loading: 'Loading products...',
    retry: 'Try again',
    successEyebrow: 'ORDER CONFIRMATION',
    thankYou: 'Thank you for your trust!',
    successMessage: 'Your order has been successfully registered. Keep your order number for any delivery enquiries.',
    trackOrder: 'Track your order',
    backHome: 'Back to home',
    backCart: 'Return to cart',
    bankTitle: 'Complete your bank transfer',
    bankMessage: 'Your order has been registered. Please transfer {amount} using your order number as the payment reference.',
    bankPending: 'Your order will be processed once the payment has been confirmed.',
    paymentCancelled: 'Payment cancelled',
    cancelledMessage: 'Your payment was not completed. Your order has not been confirmed. You can return to your cart and try again.',
    paymentChecking: 'Payment is being verified',
    paymentCheckingMessage: 'Paysera has received your request. We are waiting for secure payment confirmation.',
    paymentVerified: 'Payment confirmed',
    paymentVerifiedMessage: 'Your card payment has been confirmed. Your order is being prepared.',
    orderAccepted: 'Order accepted',
    orderAcceptedMessage: 'Your order has been successfully registered.',
    nameError: 'Please enter your full name.',
    phoneError: 'Please enter a valid phone number.',
    cityError: 'Please enter your city.',
    addressError: 'Please enter your full address.',
    emptyCartError: 'Your cart is empty.',
    invalidProduct: 'Product "{name}" does not have a valid ID or SKU.',
    invalidQuantity: 'The quantity for "{name}" is invalid.',
    invalidDesignReference: 'A custom design reference must be a valid web link. Remove the item from your bag or correct its reference in the design studio.',
    serverError: 'The server did not return an order confirmation.',
    paymentUrlError: 'A secure card payment link could not be created.',
    genericError: 'Your order could not be submitted. Please try again.',
    orderAcceptedToast: 'Order {number} has been accepted.',
    unavailable: 'Unavailable'
  },

  de: {
    eyebrow: 'ROYAL JEWELRY / KASSE',
    title: 'Schließe deine',
    titleAccent: 'Bestellung ab',
    subtitle: 'Fast geschafft. Nur noch ein paar Angaben, bevor wir deine Bestellung vorbereiten.',
    delivery: 'Lieferinformationen',
    payment: 'Zahlungsmethode',
    fullName: 'Vor- und Nachname',
    phone: 'Telefonnummer',
    email: 'E-Mail-Adresse',
    city: 'Stadt',
    address: 'Vollständige Adresse',
    note: 'Bestellhinweis',
    namePlaceholder: 'Dein vollständiger Name',
    phonePlaceholder: '+383 ...',
    emailPlaceholder: 'email@example.com',
    cityPlaceholder: 'Deine Stadt',
    addressPlaceholder: 'Straße und Hausnummer',
    notePlaceholder: 'Zusätzliche Angaben (optional)',
    required: 'Erforderlich',
    optional: 'Optional',
    cod: 'Barzahlung bei Lieferung',
    codDescription: 'Bezahle, wenn deine Bestellung ankommt.',
    card: 'Bankkarte',
    cardDescription: 'Sichere Visa- / Mastercard-Zahlung über Paysera.',
    cardUnavailable: 'Verfügbar, sobald Paysera eingerichtet ist.',
    bank: 'Banküberweisung',
    bankDescription: 'Überweise den Betrag direkt auf unser Bankkonto.',
    bankUnavailable: 'Verfügbar, sobald die Bankdaten eingerichtet sind.',
    bankDetails: 'Angaben zur Banküberweisung',
    bankHolder: 'Kontoinhaber',
    iban: 'IBAN',
    bic: 'BIC / SWIFT',
    reference: 'Zahlungsreferenz',
    referenceDescription: 'Deine Bestellnummer dient als Zahlungsreferenz.',
    summary: 'Deine Bestellung',
    quantity: 'Menge',
    subtotal: 'Zwischensumme',
    shipping: 'Versand',
    total: 'Gesamtbetrag',
    free: 'Kostenlos',
    freeShipping: 'Kostenloser Versand',
    freeShippingRemaining: 'Füge noch {amount} hinzu, um kostenlosen Versand zu erhalten.',
    freeShippingUnlocked: 'Glückwunsch! Du hast kostenlosen Versand freigeschaltet.',
    confirm: 'Bestellung aufgeben',
    processing: 'Bestellung wird verarbeitet',
    secure: 'Sicherer Checkout',
    privacy: 'Deine Bestellung wird sicher an unseren Server gesendet. Preise und Lagerbestand werden vor der Bestätigung überprüft.',
    empty: 'Dein Warenkorb ist leer',
    emptyDescription: 'Lege zuerst etwas Schönes in deinen Warenkorb.',
    shop: 'Kollektion entdecken',
    loading: 'Produkte werden geladen...',
    retry: 'Erneut versuchen',
    successEyebrow: 'BESTELLBESTÄTIGUNG',
    thankYou: 'Vielen Dank für dein Vertrauen!',
    successMessage: 'Deine Bestellung wurde erfolgreich registriert. Bewahre deine Bestellnummer für Rückfragen zur Lieferung auf.',
    backHome: 'Zur Startseite',
    backCart: 'Zurück zum Warenkorb',
    bankTitle: 'Schließe deine Überweisung ab',
    bankMessage: 'Deine Bestellung wurde registriert. Bitte überweise {amount} und verwende deine Bestellnummer als Zahlungsreferenz.',
    bankPending: 'Deine Bestellung wird bearbeitet, sobald die Zahlung bestätigt wurde.',
    paymentCancelled: 'Zahlung abgebrochen',
    cancelledMessage: 'Die Zahlung wurde nicht abgeschlossen. Deine Bestellung wurde nicht bestätigt. Du kannst zum Warenkorb zurückkehren und es erneut versuchen.',
    paymentChecking: 'Zahlung wird überprüft',
    paymentCheckingMessage: 'Paysera hat deine Anfrage erhalten. Wir warten auf die sichere Zahlungsbestätigung.',
    paymentVerified: 'Zahlung bestätigt',
    paymentVerifiedMessage: 'Deine Kartenzahlung wurde bestätigt. Deine Bestellung wird vorbereitet.',
    orderAccepted: 'Bestellung angenommen',
    orderAcceptedMessage: 'Deine Bestellung wurde erfolgreich registriert.',
    nameError: 'Bitte gib deinen vollständigen Namen ein.',
    phoneError: 'Bitte gib eine gültige Telefonnummer ein.',
    cityError: 'Bitte gib deine Stadt ein.',
    addressError: 'Bitte gib deine vollständige Adresse ein.',
    emptyCartError: 'Dein Warenkorb ist leer.',
    invalidProduct: 'Das Produkt "{name}" hat keine gültige ID oder SKU.',
    invalidQuantity: 'Die Menge für "{name}" ist ungültig.',
    invalidDesignReference: 'Der Designverweis muss ein gültiger Weblink sein. Entferne den Artikel aus dem Warenkorb oder korrigiere den Link im Designstudio.',
    serverError: 'Der Server hat keine Bestellbestätigung zurückgegeben.',
    paymentUrlError: 'Der sichere Zahlungslink konnte nicht erstellt werden.',
    genericError: 'Deine Bestellung konnte nicht gesendet werden. Bitte versuche es erneut.',
    orderAcceptedToast: 'Bestellung {number} wurde angenommen.',
    unavailable: 'Nicht verfügbar'
  },

  fr: {
    eyebrow: 'ROYAL JEWELRY / COMMANDE',
    title: 'Finalisez votre',
    titleAccent: 'commande',
    subtitle: 'Encore quelques informations avant que nous préparions votre commande.',
    delivery: 'Informations de livraison',
    payment: 'Mode de paiement',
    fullName: 'Nom complet',
    phone: 'Numéro de téléphone',
    email: 'Adresse e-mail',
    city: 'Ville',
    address: 'Adresse complète',
    note: 'Note de commande',
    namePlaceholder: 'Votre nom complet',
    phonePlaceholder: '+383 ...',
    emailPlaceholder: 'email@example.com',
    cityPlaceholder: 'Votre ville',
    addressPlaceholder: 'Rue et numéro de maison',
    notePlaceholder: 'Informations supplémentaires (facultatif)',
    required: 'Obligatoire',
    optional: 'Facultatif',
    cod: 'Paiement à la livraison',
    codDescription: 'Payez lorsque votre commande arrive.',
    card: 'Carte bancaire',
    cardDescription: 'Paiement sécurisé Visa / Mastercard via Paysera.',
    cardUnavailable: 'Disponible une fois Paysera configuré.',
    bank: 'Virement bancaire',
    bankDescription: 'Effectuez le paiement directement sur notre compte bancaire.',
    bankUnavailable: 'Disponible une fois les coordonnées bancaires configurées.',
    bankDetails: 'Coordonnées bancaires',
    bankHolder: 'Titulaire du compte',
    iban: 'IBAN',
    bic: 'BIC / SWIFT',
    reference: 'Référence du paiement',
    referenceDescription: 'Votre numéro de commande servira de référence de paiement.',
    summary: 'Votre commande',
    quantity: 'Quantité',
    subtotal: 'Sous-total',
    shipping: 'Livraison',
    total: 'Total',
    free: 'Gratuit',
    freeShipping: 'Livraison gratuite',
    freeShippingRemaining: 'Ajoutez encore {amount} pour bénéficier de la livraison gratuite.',
    freeShippingUnlocked: 'Félicitations ! La livraison gratuite est activée.',
    confirm: 'Confirmer la commande',
    processing: 'Commande en cours...',
    secure: 'Paiement sécurisé',
    privacy: 'Votre commande est envoyée de manière sécurisée à notre serveur. Les prix et le stock sont vérifiés avant confirmation.',
    empty: 'Votre panier est vide',
    emptyDescription: 'Ajoutez un article à votre panier avant de passer commande.',
    shop: 'Découvrir la collection',
    loading: 'Chargement des produits...',
    retry: 'Réessayer',
    successEyebrow: 'CONFIRMATION DE COMMANDE',
    thankYou: 'Merci pour votre confiance !',
    successMessage: 'Votre commande a été enregistrée avec succès. Conservez votre numéro de commande pour toute question concernant la livraison.',
    backHome: 'Retour à l’accueil',
    backCart: 'Retour au panier',
    bankTitle: 'Finalisez votre virement bancaire',
    bankMessage: 'Votre commande a été enregistrée. Veuillez transférer {amount} en utilisant votre numéro de commande comme référence.',
    bankPending: 'Votre commande sera traitée après confirmation du paiement.',
    paymentCancelled: 'Paiement annulé',
    cancelledMessage: 'Le paiement n’a pas été effectué. Votre commande n’a pas été confirmée. Vous pouvez retourner au panier et réessayer.',
    paymentChecking: 'Vérification du paiement',
    paymentCheckingMessage: 'Paysera a reçu votre demande. Nous attendons la confirmation sécurisée du paiement.',
    paymentVerified: 'Paiement confirmé',
    paymentVerifiedMessage: 'Votre paiement par carte a été confirmé. Votre commande est en préparation.',
    orderAccepted: 'Commande acceptée',
    orderAcceptedMessage: 'Votre commande a été enregistrée avec succès.',
    nameError: 'Veuillez saisir votre nom complet.',
    phoneError: 'Veuillez saisir un numéro de téléphone valide.',
    cityError: 'Veuillez saisir votre ville.',
    addressError: 'Veuillez saisir votre adresse complète.',
    emptyCartError: 'Votre panier est vide.',
    invalidProduct: 'Le produit "{name}" ne possède pas d’identifiant ou de SKU valide.',
    invalidQuantity: 'La quantité du produit "{name}" est invalide.',
    invalidDesignReference: 'La référence de création doit être un lien web valide. Retirez l’article du panier ou corrigez le lien dans l’atelier.',
    serverError: 'Le serveur n’a pas renvoyé de confirmation de commande.',
    paymentUrlError: 'Le lien sécurisé de paiement par carte n’a pas pu être créé.',
    genericError: 'Votre commande n’a pas pu être envoyée. Veuillez réessayer.',
    orderAcceptedToast: 'La commande {number} a été acceptée.',
    unavailable: 'Indisponible'
  }
}

export default function Checkout() {
  const {
    cart,
    productsLoaded,
    productsError,
    reloadProducts,
    subtotal,
    shipping,
    total,
    clearCart
  } = useStore()

  const { language } = useLanguage()
  const { customer } = useAuth()
  const notify = useToast()

  const lang = String(language || 'en').toLowerCase().slice(0, 2)
  const t = translations[lang] || translations.en

  const clearCartRef = useRef(clearCart)
  clearCartRef.current = clearCart

  const [done, setDone] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    const payment = params.get('payment')

    return ['return', 'cancelled'].includes(payment)
      ? {
          orderNumber: params.get('order') || '',
          paymentMethod: 'paysera',
          paymentReturn: payment,
          paymentToken: params.get('token') || ''
        }
      : null
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cod')

  const [paymentOptions, setPaymentOptions] = useState(defaultPaymentOptions)

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    address: '',
    note: ''
  })

  useEffect(() => {
    if (!customer) return

    setForm(current => ({
      ...current,
      name: customer.name || current.name,
      phone: customer.phone || current.phone,
      email: customer.email || current.email
    }))
  }, [customer])

  useEffect(() => {
    let active = true

    api('/orders/payment-options')
      .then(options => {
        if (!active || !options) return

        setPaymentOptions({
          cashOnDelivery: {
            ...defaultPaymentOptions.cashOnDelivery,
            ...options.cashOnDelivery
          },
          bankTransfer: {
            ...defaultPaymentOptions.bankTransfer,
            ...options.bankTransfer
          },
          card: {
            ...defaultPaymentOptions.card,
            ...options.card
          }
        })
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (
      done?.paymentMethod !== 'paysera' ||
      !done.paymentToken ||
      done.paymentReturn !== 'return'
    ) {
      return
    }

    let active = true

    const checkPayment = async () => {
      for (let attempt = 0; attempt < 10 && active; attempt++) {
        try {
          const result = await api(
            `/orders/payment-status/${encodeURIComponent(done.paymentToken)}`
          )

          if (result.paymentStatus === 'PAID') {
            if (!active) return

            clearCartRef.current()

            setDone(current => ({
              ...current,
              paymentVerified: true,
              orderNumber: result.orderNumber || current.orderNumber
            }))

            return
          }

          if (['FAILED', 'CANCELLED', 'REFUNDED'].includes(result.paymentStatus)) {
            if (active) {
              setDone(current => ({
                ...current,
                paymentReturn: 'cancelled'
              }))
            }

            return
          }
        } catch {
          return
        }

        await new Promise(resolve => setTimeout(resolve, 1200))
      }
    }

    checkPayment()

    return () => {
      active = false
    }
  }, [done?.paymentMethod, done?.paymentToken, done?.paymentReturn])

  const change = event => {
    const { name, value } = event.target

    setForm(current => ({
      ...current,
      [name]: value
    }))
  }

  const submit = async event => {
    event.preventDefault()

    if (submitting) return

    setSubmitting(true)
    setError('')

    try {
      const customerData = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        note: form.note.trim()
      }

      if (customerData.name.length < 2) {
        throw new Error(t.nameError)
      }

      if (customerData.phone.length < 5) {
        throw new Error(t.phoneError)
      }

      if (!customerData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerData.email)) {
        throw new Error(t.emailRequired)
      }

      if (customerData.city.length < 2) {
        throw new Error(t.cityError)
      }

      if (customerData.address.length < 4) {
        throw new Error(t.addressError)
      }

      if (!cart.length) {
        throw new Error(t.emptyCartError)
      }

      const items = cart.map(item => {
        const productIdentifier =
          item.sku ||
          item.slug ||
          item.productId ||
          item.id

        const quantity = Number(item.quantity)

        if (!productIdentifier) {
          throw new Error(
            t.invalidProduct.replace('{name}', item.name || 'Unknown')
          )
        }

        if (
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > 30
        ) {
          throw new Error(
            t.invalidQuantity.replace('{name}', item.name || 'Unknown')
          )
        }

        return {
          productId: String(productIdentifier),
          quantity,
          ...(item.configuration
            ? {
                configuration: normalizeProductConfiguration(item.configuration)
              }
            : {}),
          ...(item.variantId
            ? { variantId: String(item.variantId) }
            : {})
        }
      })

      const payload = {
        ...customerData,
        paymentMethod,
        items
      }

      const response = await api('/orders', {
        method: 'POST',
        body: JSON.stringify(payload)
      })

      if (!response?.order?.orderNumber) {
        throw new Error(t.serverError)
      }

      if (paymentMethod === 'paysera') {
        if (!response.paymentUrl) {
          throw new Error(t.paymentUrlError)
        }

        window.location.assign(response.paymentUrl)
        return
      }

      clearCart()

      setDone({
        orderNumber: response.order.orderNumber,
        phone: customerData.phone,
        paymentMethod,
        total: response.order.total
      })

      notify(
        t.orderAcceptedToast.replace(
          '{number}',
          response.order.orderNumber
        )
      )
    } catch (err) {
      console.error('Royal Jewelry checkout error:', err)

      setError(err.message === 'INVALID_DESIGN_REFERENCE' ? t.invalidDesignReference : err.message || t.genericError)
    } finally {
      setSubmitting(false)
    }
  }

  // Loading state
  if (!productsLoaded) {
    return (
      <main className="min-h-[65vh] bg-[#faf8f4] px-5 py-24">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 text-sm text-stone-500">
          <LoaderCircle size={20} className="animate-spin text-[#b89555]" />
          {t.loading}
        </div>
      </main>
    )
  }

  // Product loading error
  if (productsError) {
    return (
      <main className="min-h-[65vh] bg-[#faf8f4] px-5 py-24">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-white p-10 text-center">
          <p className="mb-6 text-sm text-red-600">
            {typeof productsError === 'string'
              ? productsError
              : productsError.message || t.genericError}
          </p>

          <button
            onClick={() => reloadProducts()}
            className="bg-[#171612] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#b89555]"
          >
            {t.retry}
          </button>
        </div>
      </main>
    )
  }

  // Order confirmation
  if (done && typeof done === 'object') {
    const cancelled = done.paymentReturn === 'cancelled'
    const bankTransfer = done.paymentMethod === 'bank_transfer'
    const paysera = done.paymentMethod === 'paysera'

    const bankAmount = Number(done.total || 0) / 100

    return (
      <main className="min-h-[75vh] bg-[#faf8f4] px-5 py-20">
        <div className="mx-auto max-w-2xl">
          <div className="border border-[#e9e2d6] bg-white px-6 py-12 text-center shadow-sm sm:px-12">
            <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-[#f7f2e8] text-[#b89555]">
              {cancelled ? (
                <CreditCard size={34} />
              ) : (
                <CheckCircle2 size={38} />
              )}
            </div>

            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#b89555]">
              {t.successEyebrow}
            </p>

            {done.orderNumber && (
              <p className="mb-5 text-xs tracking-widest text-stone-400">
                #{done.orderNumber}
              </p>
            )}

            <h1 className="font-serif text-3xl leading-tight text-[#201e19] sm:text-4xl">
              {bankTransfer ? (
                <>
                  {t.bankTitle}
                </>
              ) : cancelled ? (
                t.paymentCancelled
              ) : paysera ? (
                done.paymentVerified ? t.paymentVerified : t.paymentChecking
              ) : (
                t.thankYou
              )}
            </h1>

            {bankTransfer && (
              <div className="mt-8 border border-[#e9e2d6] bg-[#faf8f4] p-6 text-left">
                <p className="mb-5 text-sm leading-7 text-stone-600">
                  {t.bankMessage.replace('{amount}', formatPrice(bankAmount))}
                </p>

                <dl className="space-y-4 text-sm">
                  <div className="flex flex-col gap-1 border-b border-[#e9e2d6] pb-3">
                    <dt className="text-xs text-stone-400">{t.bank}</dt>
                    <dd className="font-medium text-[#201e19]">
                      {paymentOptions.bankTransfer.bankName || '—'}
                    </dd>
                  </div>

                  <div className="flex flex-col gap-1 border-b border-[#e9e2d6] pb-3">
                    <dt className="text-xs text-stone-400">{t.bankHolder}</dt>
                    <dd className="font-medium text-[#201e19]">
                      {paymentOptions.bankTransfer.accountName || '—'}
                    </dd>
                  </div>

                  <div className="flex flex-col gap-1 border-b border-[#e9e2d6] pb-3">
                    <dt className="text-xs text-stone-400">{t.iban}</dt>
                    <dd className="break-all font-medium text-[#201e19]">
                      {paymentOptions.bankTransfer.iban || '—'}
                    </dd>
                  </div>

                  {paymentOptions.bankTransfer.bic && (
                    <div className="flex flex-col gap-1 border-b border-[#e9e2d6] pb-3">
                      <dt className="text-xs text-stone-400">{t.bic}</dt>
                      <dd className="font-medium text-[#201e19]">
                        {paymentOptions.bankTransfer.bic}
                      </dd>
                    </div>
                  )}

                  <div className="flex flex-col gap-1">
                    <dt className="text-xs text-stone-400">{t.reference}</dt>
                    <dd className="font-semibold tracking-wider text-[#b89555]">
                      {done.orderNumber}
                    </dd>
                  </div>
                </dl>

                <p className="mt-6 text-xs leading-6 text-stone-500">
                  {t.bankPending}
                </p>
              </div>
            )}

            {cancelled && (
              <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-stone-500">
                {t.cancelledMessage}
              </p>
            )}

            {paysera && !cancelled && (
              <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-stone-500">
                {done.paymentVerified
                  ? t.paymentVerifiedMessage
                  : t.paymentCheckingMessage}
              </p>
            )}

            {!bankTransfer && !cancelled && !paysera && (
              <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-stone-500">
                {t.successMessage}
              </p>
            )}

            {done.orderNumber && !cancelled && (
              <Link
                to={`/tracking?order=${encodeURIComponent(done.orderNumber)}${done.phone ? `&phone=${encodeURIComponent(done.phone)}` : ''}`}
                className="mt-4 inline-flex items-center justify-center gap-3 border border-[#b89555] px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#8c6a37] transition hover:bg-[#faf8f4]"
              >
                {t.trackOrder}
                <Truck size={15} />
              </Link>
            )}

            <Link
              to={cancelled ? '/cart' : '/'}
              className="mt-9 inline-flex items-center justify-center gap-3 bg-[#171612] px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#b89555]"
            >
              {cancelled ? t.backCart : t.backHome}
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </main>
    )
  }

  // Legacy success state
  if (done && typeof done === 'string') {
    return (
      <main className="min-h-[70vh] bg-[#faf8f4] px-5 py-24">
        <div className="mx-auto max-w-xl border border-[#e9e2d6] bg-white px-8 py-14 text-center">
          <CheckCircle2 size={48} className="mx-auto mb-7 text-[#b89555]" />

          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#b89555]">
            {t.successEyebrow} #{done}
          </p>

          <h1 className="font-serif text-4xl text-[#201e19]">
            {t.thankYou}
          </h1>

          <p className="mt-5 text-sm leading-7 text-stone-500">
            {t.successMessage}
          </p>

          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-3 bg-[#171612] px-8 py-4 text-xs font-semibold uppercase tracking-widest text-white"
          >
            {t.backHome}
            <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    )
  }

  // Empty cart
  if (!cart.length) {
    return (
      <main className="min-h-[70vh] bg-[#faf8f4] px-5 py-24">
        <div className="mx-auto max-w-xl border border-[#e9e2d6] bg-white px-8 py-16 text-center">
          <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-[#f7f2e8] text-[#b89555]">
            <PackageCheck size={34} />
          </div>

          <h1 className="font-serif text-3xl text-[#201e19]">
            {t.empty}
          </h1>

          <p className="mt-4 text-sm leading-7 text-stone-500">
            {t.emptyDescription}
          </p>

          <Link
            to="/shop"
            className="mt-8 inline-flex items-center gap-3 bg-[#171612] px-8 py-4 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-[#b89555]"
          >
            {t.shop}
            <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    )
  }

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_LIMIT - subtotal
  )

  const shippingProgress = Math.min(
    100,
    (subtotal / FREE_SHIPPING_LIMIT) * 100
  )

  return (
    <main className="min-h-screen bg-[#faf8f4] px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Page heading */}
        <div className="mb-12 text-center">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.35em] text-[#b89555]">
            {t.eyebrow}
          </p>

          <h1 className="font-serif text-4xl text-[#201e19] sm:text-5xl">
            {t.title}{' '}
            <span className="italic text-[#b89555]">
              {t.titleAccent}
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-stone-500">
            {t.subtitle}
          </p>
        </div>

        {/* Checkout layout */}
        <div className="grid items-start gap-8 lg:grid-cols-[1.4fr_0.8fr] lg:gap-12">

          {/* Form */}
          <form
            onSubmit={submit}
            className="space-y-8"
          >

            {/* Delivery information */}
            <section className="border border-[#e9e2d6] bg-white p-5 sm:p-8">
              <div className="mb-8 flex items-center gap-4 border-b border-[#eee9e0] pb-6">
                <span className="font-serif text-2xl text-[#b89555]">01</span>

                <div>
                  <h2 className="font-serif text-2xl text-[#201e19]">
                    {t.delivery}
                  </h2>
                  <p className="mt-1 text-xs text-stone-400">
                    {t.required} *
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <label className="block">
                  <span className="mb-2 block text-xs font-semibold text-[#39362f]">
                    {t.fullName} *
                  </span>

                  <input
                    name="name"
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.name}
                    onChange={change}
                    placeholder={t.namePlaceholder}
                    autoComplete="name"
                    className="w-full border border-[#e9e2d6] bg-[#fdfcf9] px-4 py-3.5 text-sm text-[#201e19] outline-none transition placeholder:text-stone-400 focus:border-[#b89555] focus:bg-white"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-semibold text-[#39362f]">
                    {t.phone} *
                  </span>

                  <input
                    name="phone"
                    type="tel"
                    required
                    minLength={5}
                    maxLength={30}
                    value={form.phone}
                    onChange={change}
                    placeholder={t.phonePlaceholder}
                    autoComplete="tel"
                    className="w-full border border-[#e9e2d6] bg-[#fdfcf9] px-4 py-3.5 text-sm text-[#201e19] outline-none transition placeholder:text-stone-400 focus:border-[#b89555] focus:bg-white"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-semibold text-[#39362f]">
                    {t.email} *
                  </span>

                  <input
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    value={form.email}
                    onChange={change}
                    placeholder={t.emailPlaceholder}
                    autoComplete="email"
                    className="w-full border border-[#e9e2d6] bg-[#fdfcf9] px-4 py-3.5 text-sm text-[#201e19] outline-none transition placeholder:text-stone-400 focus:border-[#b89555] focus:bg-white"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-xs font-semibold text-[#39362f]">
                    {t.city} *
                  </span>

                  <input
                    name="city"
                    required
                    minLength={2}
                    maxLength={100}
                    value={form.city}
                    onChange={change}
                    placeholder={t.cityPlaceholder}
                    autoComplete="address-level2"
                    className="w-full border border-[#e9e2d6] bg-[#fdfcf9] px-4 py-3.5 text-sm text-[#201e19] outline-none transition placeholder:text-stone-400 focus:border-[#b89555] focus:bg-white"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-xs font-semibold text-[#39362f]">
                    {t.address} *
                  </span>

                  <input
                    name="address"
                    required
                    minLength={4}
                    maxLength={250}
                    value={form.address}
                    onChange={change}
                    placeholder={t.addressPlaceholder}
                    autoComplete="street-address"
                    className="w-full border border-[#e9e2d6] bg-[#fdfcf9] px-4 py-3.5 text-sm text-[#201e19] outline-none transition placeholder:text-stone-400 focus:border-[#b89555] focus:bg-white"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-xs font-semibold text-[#39362f]">
                    {t.note}
                    <span className="ml-2 font-normal text-stone-400">
                      ({t.optional})
                    </span>
                  </span>

                  <textarea
                    name="note"
                    rows={3}
                    maxLength={1000}
                    value={form.note}
                    onChange={change}
                    placeholder={t.notePlaceholder}
                    className="w-full resize-none border border-[#e9e2d6] bg-[#fdfcf9] px-4 py-3.5 text-sm text-[#201e19] outline-none transition placeholder:text-stone-400 focus:border-[#b89555] focus:bg-white"
                  />
                </label>
              </div>
            </section>

            {/* Payment methods */}
            <section className="border border-[#e9e2d6] bg-white p-5 sm:p-8">
              <div className="mb-8 flex items-center gap-4 border-b border-[#eee9e0] pb-6">
                <span className="font-serif text-2xl text-[#b89555]">02</span>

                <div>
                  <h2 className="font-serif text-2xl text-[#201e19]">
                    {t.payment}
                  </h2>
                  <p className="mt-1 text-xs text-stone-400">
                    {t.secure}
                  </p>
                </div>
              </div>

              <div className="space-y-3">

                {/* Cash on delivery */}
                <label
                  className={`flex cursor-pointer items-center gap-4 border p-4 transition ${
                    paymentMethod === 'cod'
                      ? 'border-[#b89555] bg-[#faf8f2]'
                      : 'border-[#e9e2d6] hover:border-[#c9b58f]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={event => setPaymentMethod(event.target.value)}
                    className="accent-[#b89555]"
                  />

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#f4f0e8] text-[#b89555]">
                    <Banknote size={21} />
                  </div>

                  <span className="min-w-0 flex-1">
                    <b className="block text-sm text-[#201e19]">
                      {t.cod}
                    </b>
                    <small className="mt-1 block text-xs leading-5 text-stone-500">
                      {t.codDescription}
                    </small>
                  </span>

                  {paymentMethod === 'cod' && (
                    <CheckCircle2 size={19} className="shrink-0 text-[#b89555]" />
                  )}
                </label>

                {/* Card payment */}
                <label
                  className={`flex items-center gap-4 border p-4 transition ${
                    paymentOptions.card.enabled
                      ? 'cursor-pointer'
                      : 'cursor-not-allowed opacity-50'
                  } ${
                    paymentMethod === 'paysera'
                      ? 'border-[#b89555] bg-[#faf8f2]'
                      : 'border-[#e9e2d6]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="paysera"
                    checked={paymentMethod === 'paysera'}
                    disabled={!paymentOptions.card.enabled}
                    onChange={event => setPaymentMethod(event.target.value)}
                    className="accent-[#b89555]"
                  />

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#f4f0e8] text-[#b89555]">
                    <CreditCard size={21} />
                  </div>

                  <span className="min-w-0 flex-1">
                    <b className="block text-sm text-[#201e19]">
                      {t.card}
                    </b>
                    <small className="mt-1 block text-xs leading-5 text-stone-500">
                      {paymentOptions.card.enabled
                        ? t.cardDescription
                        : t.cardUnavailable}
                    </small>
                  </span>

                  {paymentMethod === 'paysera' && (
                    <CheckCircle2 size={19} className="shrink-0 text-[#b89555]" />
                  )}
                </label>

                {/* Bank transfer */}
                <label
                  className={`flex items-center gap-4 border p-4 transition ${
                    paymentOptions.bankTransfer.enabled
                      ? 'cursor-pointer'
                      : 'cursor-not-allowed opacity-50'
                  } ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#b89555] bg-[#faf8f2]'
                      : 'border-[#e9e2d6]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bank_transfer"
                    checked={paymentMethod === 'bank_transfer'}
                    disabled={!paymentOptions.bankTransfer.enabled}
                    onChange={event => setPaymentMethod(event.target.value)}
                    className="accent-[#b89555]"
                  />

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#f4f0e8] text-[#b89555]">
                    <Landmark size={21} />
                  </div>

                  <span className="min-w-0 flex-1">
                    <b className="block text-sm text-[#201e19]">
                      {t.bank}
                    </b>
                    <small className="mt-1 block text-xs leading-5 text-stone-500">
                      {paymentOptions.bankTransfer.enabled
                        ? t.bankDescription
                        : t.bankUnavailable}
                    </small>
                  </span>

                  {paymentMethod === 'bank_transfer' && (
                    <CheckCircle2 size={19} className="shrink-0 text-[#b89555]" />
                  )}
                </label>
              </div>

              {/* Bank details preview */}
              {paymentMethod === 'bank_transfer' &&
                paymentOptions.bankTransfer.enabled && (
                  <div className="mt-5 border border-[#e9e2d6] bg-[#faf8f4] p-5">
                    <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-[#b89555]">
                      {t.bankDetails}
                    </h3>

                    <div className="space-y-3 text-sm">
                      <p className="flex justify-between gap-4">
                        <span className="text-stone-500">{t.bank}</span>
                        <strong className="text-right text-[#201e19]">
                          {paymentOptions.bankTransfer.bankName}
                        </strong>
                      </p>

                      <p className="flex justify-between gap-4">
                        <span className="text-stone-500">{t.bankHolder}</span>
                        <strong className="text-right text-[#201e19]">
                          {paymentOptions.bankTransfer.accountName}
                        </strong>
                      </p>

                      <div className="border-t border-[#e9e2d6] pt-3">
                        <span className="mb-2 block text-xs text-stone-500">
                          {t.iban}
                        </span>
                        <code className="block break-all text-sm font-semibold text-[#201e19]">
                          {paymentOptions.bankTransfer.iban}
                        </code>
                      </div>
                    </div>

                    <p className="mt-4 text-xs leading-5 text-stone-500">
                      {t.referenceDescription}
                    </p>
                  </div>
                )}
            </section>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* Submit button */}
            <button
              disabled={submitting}
              type="submit"
              className="flex w-full items-center justify-center gap-3 bg-[#171612] px-8 py-5 text-xs font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#b89555] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  {t.processing}
                  <LoaderCircle size={17} className="animate-spin" />
                </>
              ) : (
                <>
                  {t.confirm}
                  <LockKeyhole size={16} />
                </>
              )}
            </button>

            <div className="flex items-start justify-center gap-3 px-3">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#b89555]" />
              <p className="max-w-lg text-center text-[11px] leading-6 text-stone-400">
                {t.privacy}
              </p>
            </div>
          </form>

          {/* Order summary */}
          <aside className="border border-[#e9e2d6] bg-white p-5 sm:p-8 lg:sticky lg:top-8">
            <h2 className="mb-7 font-serif text-2xl text-[#201e19]">
              {t.summary}
            </h2>

            <div className="space-y-5">
              {cart.map((item, index) => (
                <div
                  className="flex gap-4 border-b border-[#eee9e0] pb-5"
                  key={item.cartKey || `${item.id || item.sku || index}:${index}`}
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden bg-[#f7f4ee]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium text-[#201e19]">
                      {item.name}
                    </h3>

                    <p className="mt-2 text-xs text-stone-400">
                      {t.quantity}: {item.quantity}
                    </p>

                    {item.configuration && (
                      <div className="mt-2 space-y-1 text-[11px] text-stone-500">
                        {Object.entries(item.configuration)
                          .filter(([, value]) => value !== '')
                          .map(([key, value]) => (
                            <p key={key}>
                              {key}: {String(value)}
                            </p>
                          ))}
                      </div>
                    )}
                  </div>

                  <strong className="shrink-0 text-sm text-[#201e19]">
                    {formatPrice(item.price * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            {/* Free shipping progress */}
            <div className="my-7 bg-[#faf8f4] p-4">
              <div className="mb-3 flex items-center gap-2">
                <Truck size={17} className="text-[#b89555]" />
                <span className="text-xs font-semibold text-[#39362f]">
                  {t.freeShipping}
                </span>
              </div>

              <div className="h-1.5 overflow-hidden bg-[#e9e2d6]">
                <div
                  className="h-full bg-[#b89555] transition-all duration-500"
                  style={{ width: `${shippingProgress}%` }}
                />
              </div>

              <p className="mt-3 text-[11px] leading-5 text-stone-500">
                {remainingForFreeShipping > 0
                  ? t.freeShippingRemaining.replace(
                      '{amount}',
                      formatPrice(remainingForFreeShipping)
                    )
                  : t.freeShippingUnlocked}
              </p>
            </div>

            {/* Totals */}
            <OrderTotals
              subtotal={subtotal}
              shipping={shipping}
              total={total}
            />

            <div className="mt-7 flex items-center justify-center gap-2 border-t border-[#eee9e0] pt-6 text-[10px] uppercase tracking-[0.16em] text-stone-400">
              <LockKeyhole size={13} className="text-[#b89555]" />
              {t.secure}
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
