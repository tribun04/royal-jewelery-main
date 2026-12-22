
import { useState } from 'react'
import { Check, Search, Truck, MapPin, Package, CreditCard, ArrowUpRight, Clock3 } from 'lucide-react'
import { api } from '../lib/api'
import { useLanguage } from '../context/LanguageContext'
import '../styles/order-tracking.css'

const translations = {
  en: {
    eyebrow: 'ROYAL JEWELRY / DELIVERY',
    title: 'Track your',
    titleAccent: 'order',
    description: 'Enter your order number and the phone number used at checkout.',
    orderNumber: 'Order number',
    phone: 'Phone number',
    orderPlaceholder: 'RJ-...',
    phonePlaceholder: '+383 ...',
    search: 'Track order',
    searching: 'Searching...',
    notFound: 'Order could not be found.',
    map: 'SHIPMENT LOCATION',
    courierUpdate: 'Courier update',
    destination: 'Destination',
    lastLocation: 'Last reported location',
    locationUnavailable: 'The map shows the delivery area. Live courier location is not available.',
    openMap: 'Open map',
    progress: 'Order progress',
    order: 'Order',
    status: 'Status',
    payment: 'Payment',
    courier: 'Courier',
    trackingNumber: 'Tracking number',
    stages: [
      'Order received',
      'Order confirmed',
      'Preparing your order',
      'Order shipped',
      'Order delivered'
    ],
    canceled: 'Order cancelled',
    refunded: 'Order refunded',
    paymentStatuses: {
      PENDING: 'Pending',
      PAID: 'Paid',
      FAILED: 'Failed',
      REFUNDED: 'Refunded'
    },
    statusNames: {
      PENDING: 'Pending',
      CONFIRMED: 'Confirmed',
      PROCESSING: 'Processing',
      SHIPPED: 'Shipped',
      DELIVERED: 'Delivered',
      CANCELLED: 'Cancelled',
      REFUNDED: 'Refunded'
    },
    emptyTitle: 'Your delivery journey starts here',
    emptyText: 'Track your Royal Jewelry order and stay updated at every step.',
    secure: 'Secure order lookup',
    secureText: 'Your order details are only shown after verifying your phone number.'
  },
  de: {
    eyebrow: 'ROYAL JEWELRY / LIEFERUNG',
    title: 'Verfolge deine',
    titleAccent: 'Bestellung',
    description: 'Gib deine Bestellnummer und die beim Kauf verwendete Telefonnummer ein.',
    orderNumber: 'Bestellnummer',
    phone: 'Telefonnummer',
    orderPlaceholder: 'RJ-...',
    phonePlaceholder: '+383 ...',
    search: 'Bestellung verfolgen',
    searching: 'Suche läuft...',
    notFound: 'Die Bestellung wurde nicht gefunden.',
    map: 'SENDUNGSSTANDORT',
    courierUpdate: 'Kurier-Update',
    destination: 'Zielort',
    lastLocation: 'Zuletzt gemeldeter Standort',
    locationUnavailable: 'Die Karte zeigt das Liefergebiet. Der Live-Standort des Kuriers ist nicht verfügbar.',
    openMap: 'Karte öffnen',
    progress: 'Bestellfortschritt',
    order: 'Bestellung',
    status: 'Status',
    payment: 'Zahlung',
    courier: 'Kurier',
    trackingNumber: 'Sendungsnummer',
    stages: [
      'Bestellung eingegangen',
      'Bestellung bestätigt',
      'Bestellung wird vorbereitet',
      'Bestellung versendet',
      'Bestellung zugestellt'
    ],
    canceled: 'Bestellung storniert',
    refunded: 'Bestellung erstattet',
    paymentStatuses: {
      PENDING: 'Ausstehend',
      PAID: 'Bezahlt',
      FAILED: 'Fehlgeschlagen',
      REFUNDED: 'Erstattet'
    },
    statusNames: {
      PENDING: 'Ausstehend',
      CONFIRMED: 'Bestätigt',
      PROCESSING: 'In Bearbeitung',
      SHIPPED: 'Versendet',
      DELIVERED: 'Zugestellt',
      CANCELLED: 'Storniert',
      REFUNDED: 'Erstattet'
    },
    emptyTitle: 'Deine Lieferung beginnt hier',
    emptyText: 'Verfolge deine Royal Jewelry Bestellung und bleibe über jeden Schritt informiert.',
    secure: 'Sichere Bestellabfrage',
    secureText: 'Deine Bestelldaten werden erst nach Überprüfung deiner Telefonnummer angezeigt.'
  },
  fr: {
    eyebrow: 'ROYAL JEWELRY / LIVRAISON',
    title: 'Suivez votre',
    titleAccent: 'commande',
    description: 'Saisissez votre numéro de commande et le numéro de téléphone utilisé lors de votre achat.',
    orderNumber: 'Numéro de commande',
    phone: 'Numéro de téléphone',
    orderPlaceholder: 'RJ-...',
    phonePlaceholder: '+383 ...',
    search: 'Suivre la commande',
    searching: 'Recherche en cours...',
    notFound: 'Commande introuvable.',
    map: 'EMPLACEMENT DE L’ENVOI',
    courierUpdate: 'Mise à jour du livreur',
    destination: 'Destination',
    lastLocation: 'Dernière position signalée',
    locationUnavailable: 'La carte indique la zone de livraison. La position du livreur en direct n’est pas disponible.',
    openMap: 'Ouvrir la carte',
    progress: 'Suivi de la commande',
    order: 'Commande',
    status: 'Statut',
    payment: 'Paiement',
    courier: 'Livreur',
    trackingNumber: 'Numéro de suivi',
    stages: [
      'Commande reçue',
      'Commande confirmée',
      'Préparation de la commande',
      'Commande expédiée',
      'Commande livrée'
    ],
    canceled: 'Commande annulée',
    refunded: 'Commande remboursée',
    paymentStatuses: {
      PENDING: 'En attente',
      PAID: 'Payé',
      FAILED: 'Échoué',
      REFUNDED: 'Remboursé'
    },
    statusNames: {
      PENDING: 'En attente',
      CONFIRMED: 'Confirmée',
      PROCESSING: 'En préparation',
      SHIPPED: 'Expédiée',
      DELIVERED: 'Livrée',
      CANCELLED: 'Annulée',
      REFUNDED: 'Remboursée'
    },
    emptyTitle: 'Le suivi de votre livraison commence ici',
    emptyText: 'Suivez votre commande Royal Jewelry et restez informé à chaque étape.',
    secure: 'Recherche sécurisée',
    secureText: 'Les détails de votre commande sont affichés uniquement après vérification de votre numéro de téléphone.'
  }
}

const cityCoordinates = {
  pristina: [42.6629, 21.1655],
  prishtina: [42.6629, 21.1655],
  prizren: [42.2139, 20.7397],
  peja: [42.6591, 20.2883],
  peje: [42.6591, 20.2883],
  gjakova: [42.3803, 20.4308],
  gjilan: [42.4635, 21.4694],
  ferizaj: [42.3702, 21.1553],
  mitrovica: [42.8914, 20.8659],
  podujeva: [42.9106, 21.1931],
  vushtrri: [42.8231, 20.9675]
}

function MapPanel({ order, t, locale }) {
  const shipment = order.shipment || {}

  const hasCarrierLocation =
    Number.isFinite(shipment.locationLatitude) &&
    Number.isFinite(shipment.locationLongitude)

  const normalizedCity = order.city
    ?.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

  const [latitude, longitude] = hasCarrierLocation
    ? [shipment.locationLatitude, shipment.locationLongitude]
    : cityCoordinates[normalizedCity] || [42.6629, 21.1655]

  const bbox = `${longitude - 0.025},${latitude - 0.018},${longitude + 0.025},${latitude + 0.018}`

  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${latitude},${longitude}`

  const mapLink = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=14/${latitude}/${longitude}`

  const updatedAt = shipment.locationUpdatedAt
    ? new Date(shipment.locationUpdatedAt).toLocaleString(locale)
    : ''

  return (
    <section className="tracking-map-card">
      <div className="tracking-map-heading">
        <div>
          <p className="tracking-section-eyebrow">{t.map}</p>
          <h2><MapPin size={17} /> {shipment.locationLabel || order.city || t.destination}</h2>
        </div>

        <span className={`tracking-location-pill ${hasCarrierLocation ? 'is-live' : ''}`}>
          <span className="tracking-live-dot" />
          {hasCarrierLocation ? t.courierUpdate : t.destination}
        </span>
      </div>

      <div className="tracking-map-frame">
        <iframe
          title={`${t.map} ${order.city || ''}`}
          src={mapUrl}
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="tracking-map-footer">
        <p>
          <MapPin size={15} />
          {hasCarrierLocation
            ? `${t.lastLocation}${updatedAt ? ` · ${updatedAt}` : ''}`
            : t.locationUnavailable}
        </p>

        <a href={mapLink} target="_blank" rel="noreferrer">
          {t.openMap} <ArrowUpRight size={15} />
        </a>
      </div>
    </section>
  )
}

function TrackingProgress({ status, t }) {
  const canceled = ['CANCELLED', 'REFUNDED'].includes(status)
  const currentIndex = [
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'SHIPPED',
    'DELIVERED'
  ].indexOf(status)

  return (
    <section className="tracking-progress-card">
      <div className="tracking-card-heading">
        <div>
          <p className="tracking-section-eyebrow">{t.progress}</p>
          <h2>{t.statusNames[status] || status}</h2>
        </div>
        <span className="tracking-progress-count">
          {canceled ? '—' : `${Math.max(currentIndex + 1, 0)}/5`}
        </span>
      </div>

      <ol className="tracking-progress">
        {t.stages.map((label, index) => {
          const complete = !canceled && currentIndex >= index
          const current = !canceled && currentIndex === index

          return (
            <li
              key={label}
              className={`${complete ? 'is-complete' : ''} ${current ? 'is-current' : ''}`}
            >
              <span className="tracking-stage-icon">
                {complete ? <Check size={15} /> : index + 1}
              </span>
              <span className="tracking-stage-label">{label}</span>
            </li>
          )
        })}

        {canceled && (
          <li className="is-canceled">
            <span className="tracking-stage-icon">!</span>
            <span className="tracking-stage-label">
              {status === 'REFUNDED' ? t.refunded : t.canceled}
            </span>
          </li>
        )}
      </ol>
    </section>
  )
}

export default function OrderTracking() {
  const { language } = useLanguage()
  const lang = (language || 'en').toLowerCase().slice(0, 2)
  const t = translations[lang] || translations.en

  const locale = {
    en: 'en-GB',
    de: 'de-DE',
    fr: 'fr-FR'
  }[lang] || 'en-GB'

  const params = new URLSearchParams(window.location.search)

  const [number, setNumber] = useState(params.get('order') || '')
  const [phone, setPhone] = useState(params.get('phone') || '')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async event => {
    event.preventDefault()

    if (loading) return

    setLoading(true)
    setOrder(null)
    setError('')

    try {
      const result = await api(
        `/orders/track/${encodeURIComponent(number.trim())}?phone=${encodeURIComponent(phone.trim())}`
      )

      if (!result?.order) {
        throw new Error(t.notFound)
      }

      setOrder(result.order)
    } catch (requestError) {
      setError(requestError.message || t.notFound)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="tracking-page">
      <div className="tracking-container">
        <header className="tracking-hero">
          <div className="tracking-hero-icon">
            <Package size={25} strokeWidth={1.4} />
          </div>

          <p className="tracking-eyebrow">{t.eyebrow}</p>

          <h1>
            {t.title} <em>{t.titleAccent}</em>
          </h1>

          <p className="tracking-description">{t.description}</p>
        </header>

        <section className="tracking-search-card">
          <div className="tracking-search-heading">
            <div>
              <span className="tracking-search-number">01</span>
              <h2>{t.search}</h2>
              <p>{t.secureText}</p>
            </div>
            <div className="tracking-search-icon">
              <Search size={22} />
            </div>
          </div>

          <form className="tracking-form" onSubmit={submit}>
            <label>
              <span>{t.orderNumber}</span>
              <div className="tracking-input-wrap">
                <Package size={17} />
                <input
                  required
                  value={number}
                  onChange={event => setNumber(event.target.value)}
                  placeholder={t.orderPlaceholder}
                  autoComplete="off"
                />
              </div>
            </label>

            <label>
              <span>{t.phone}</span>
              <div className="tracking-input-wrap">
                <span className="tracking-phone-icon">+</span>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={event => setPhone(event.target.value)}
                  placeholder={t.phonePlaceholder}
                  autoComplete="tel"
                />
              </div>
            </label>

            <button className="tracking-submit" type="submit" disabled={loading}>
              {loading ? t.searching : t.search}
              <Search size={17} />
            </button>
          </form>

          <div className="tracking-secure-note">
            <span><Check size={13} /></span>
            <p>{t.secure}</p>
          </div>
        </section>

        {error && (
          <div className="tracking-error" role="alert">
            <span>!</span>
            {error}
          </div>
        )}

        {!order && !error && (
          <section className="tracking-empty">
            <div className="tracking-empty-icon">
              <Truck size={30} strokeWidth={1.3} />
            </div>
            <h2>{t.emptyTitle}</h2>
            <p>{t.emptyText}</p>
          </section>
        )}

        {order && (
          <div className="tracking-order-result">
            <section className="tracking-result-card">
              <div className="tracking-result-icon">
                <Truck size={23} />
              </div>

              <div className="tracking-result-main">
                <p className="tracking-section-eyebrow">{t.order}</p>
                <h2>{order.orderNumber}</h2>
                <span className="tracking-order-status">
                  {t.statusNames[order.status] || order.status}
                </span>
              </div>

              <div className="tracking-result-payment">
                <span><CreditCard size={15} /> {t.payment}</span>
                <strong>
                  {t.paymentStatuses[order.paymentStatus] || order.paymentStatus}
                </strong>
              </div>
            </section>

            {order.shipment?.trackingNumber && (
              <section className="tracking-shipment-info">
                <div>
                  <Truck size={18} />
                  <span>{t.courier}</span>
                  <strong>{order.shipment.courier || '—'}</strong>
                </div>
                <div>
                  <Package size={18} />
                  <span>{t.trackingNumber}</span>
                  <strong>{order.shipment.trackingNumber}</strong>
                </div>
              </section>
            )}

            <TrackingProgress status={order.status} t={t} />

            <MapPanel order={order} t={t} locale={locale} />
          </div>
        )}

        <footer className="tracking-bottom-note">
          <Clock3 size={15} />
          <span>Royal Jewelry · {t.secure}</span>
        </footer>
      </div>
    </main>
  )
}
