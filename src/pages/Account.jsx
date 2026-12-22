
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

import {
  LogOut,
  Package,
  ArrowRight,
  ShoppingBag,
  Truck,
  CalendarDays,
  RefreshCw,
  UserRound,
  Gem,
  CheckCircle2,
  Clock3
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { api } from '../lib/api'
import { formatMoney, statusLabel } from '../lib/format'

const translations = {
  sq: {
    eyebrow: 'ROYAL JEWELRY / LLOGARIA',
    greeting: 'Përshëndetje,',
    intro: 'Mirë se u riktheve në hapësirën tënde personale.',
    account: 'LLOGARIA JOTE',
    member: 'Anëtar i Royal Jewelry',
    logout: 'Dil nga llogaria',
    orders: 'Porositë e mia',
    ordersIntro: 'Këtu mund të përcjellësh të gjitha blerjet e tua.',
    order: 'POROSIA',
    date: 'DATA',
    items: 'PRODUKTET E POROSITURA',
    shipping: 'Dërgesa',
    free: 'Falas',
    total: 'Totali',
    tracking: 'Numri i përcjelljes',
    courier: 'Korrieri',
    loading: 'Duke ngarkuar llogarinë...',
    loadingOrders: 'Duke ngarkuar porositë...',
    error: 'Nuk mundëm t’i ngarkojmë porositë.',
    retry: 'Provo përsëri',
    emptyTitle: 'Ende nuk ke porosi.',
    emptyText: 'Porosia jote e parë mund të jetë fillimi i një koleksioni të veçantë.',
    shop: 'Eksploro koleksionin',
    singular: 'POROSI',
    plural: 'POROSI',
    pending: 'Në pritje',
    paid: 'E paguar',
    processing: 'Në proces',
    shipped: 'E dërguar',
    delivered: 'E dorëzuar',
    cancelled: 'E anuluar',
    refunded: 'E rimbursuar',
    failed: 'E dështuar'
  },

  en: {
    eyebrow: 'ROYAL JEWELRY / ACCOUNT',
    greeting: 'Welcome back,',
    intro: 'Welcome back to your personal space.',
    account: 'YOUR ACCOUNT',
    member: 'Royal Jewelry Member',
    logout: 'Sign out',
    orders: 'My orders',
    ordersIntro: 'Keep track of all your purchases in one place.',
    order: 'ORDER',
    date: 'DATE',
    items: 'ORDERED ITEMS',
    shipping: 'Shipping',
    free: 'Free',
    total: 'Total',
    tracking: 'Tracking number',
    courier: 'Courier',
    loading: 'Loading your account...',
    loadingOrders: 'Loading your orders...',
    error: 'We could not load your orders.',
    retry: 'Try again',
    emptyTitle: 'No orders yet.',
    emptyText: 'Your first order could be the beginning of a beautiful collection.',
    shop: 'Explore collection',
    singular: 'ORDER',
    plural: 'ORDERS',
    pending: 'Pending',
    paid: 'Paid',
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    refunded: 'Refunded',
    failed: 'Failed'
  },

  de: {
    eyebrow: 'ROYAL JEWELRY / KONTO',
    greeting: 'Willkommen zurück,',
    intro: 'Willkommen zurück in deinem persönlichen Bereich.',
    account: 'DEIN KONTO',
    member: 'Royal Jewelry Mitglied',
    logout: 'Abmelden',
    orders: 'Meine Bestellungen',
    ordersIntro: 'Hier kannst du alle deine Einkäufe verfolgen.',
    order: 'BESTELLUNG',
    date: 'DATUM',
    items: 'BESTELLTE PRODUKTE',
    shipping: 'Versand',
    free: 'Kostenlos',
    total: 'Gesamtbetrag',
    tracking: 'Sendungsnummer',
    courier: 'Kurier',
    loading: 'Dein Konto wird geladen...',
    loadingOrders: 'Deine Bestellungen werden geladen...',
    error: 'Deine Bestellungen konnten nicht geladen werden.',
    retry: 'Erneut versuchen',
    emptyTitle: 'Noch keine Bestellungen.',
    emptyText: 'Deine erste Bestellung könnte der Beginn einer besonderen Kollektion sein.',
    shop: 'Kollektion entdecken',
    singular: 'BESTELLUNG',
    plural: 'BESTELLUNGEN',
    pending: 'Ausstehend',
    paid: 'Bezahlt',
    processing: 'In Bearbeitung',
    shipped: 'Versendet',
    delivered: 'Zugestellt',
    cancelled: 'Storniert',
    refunded: 'Erstattet',
    failed: 'Fehlgeschlagen'
  },

  fr: {
    eyebrow: 'ROYAL JEWELRY / COMPTE',
    greeting: 'Bon retour,',
    intro: 'Bienvenue dans votre espace personnel.',
    account: 'VOTRE COMPTE',
    member: 'Membre Royal Jewelry',
    logout: 'Se déconnecter',
    orders: 'Mes commandes',
    ordersIntro: 'Retrouvez et suivez tous vos achats au même endroit.',
    order: 'COMMANDE',
    date: 'DATE',
    items: 'ARTICLES COMMANDÉS',
    shipping: 'Livraison',
    free: 'Gratuite',
    total: 'Total',
    tracking: 'Numéro de suivi',
    courier: 'Transporteur',
    loading: 'Chargement de votre compte...',
    loadingOrders: 'Chargement de vos commandes...',
    error: 'Impossible de charger vos commandes.',
    retry: 'Réessayer',
    emptyTitle: 'Aucune commande pour le moment.',
    emptyText: 'Votre première commande pourrait marquer le début d’une magnifique collection.',
    shop: 'Découvrir la collection',
    singular: 'COMMANDE',
    plural: 'COMMANDES',
    pending: 'En attente',
    paid: 'Payée',
    processing: 'En cours',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée',
    refunded: 'Remboursée',
    failed: 'Échouée'
  }
}

const statusTranslations = {
  pending: 'pending',
  awaiting_payment: 'pending',
  paid: 'paid',
  completed: 'paid',
  processing: 'processing',
  confirmed: 'processing',
  shipped: 'shipped',
  dispatched: 'shipped',
  delivered: 'delivered',
  cancelled: 'cancelled',
  canceled: 'cancelled',
  refunded: 'refunded',
  failed: 'failed'
}

function getLocalizedStatus(status, t) {
  const key = String(status || '').toLowerCase().replaceAll('-', '_').replaceAll(' ', '_')
  const translationKey = statusTranslations[key]

  return translationKey ? t[translationKey] : statusLabel(status)
}

function getDateLocale(language) {
  return {
    sq: 'sq-AL',
    en: 'en-GB',
    de: 'de-DE',
    fr: 'fr-FR'
  }[language] || 'en-GB'
}

export default function Account() {
  const { customer, ready, logout } = useAuth()
  const { language } = useLanguage()

  const navigate = useNavigate()
  const t = translations[language] || translations.en

  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    if (!customer) return

    let active = true

    setOrders(null)
    setError('')

    api('/orders/mine')
      .then(({ orders }) => {
        if (active) setOrders(orders)
      })
      .catch(err => {
        if (active) setError(err.message)
      })

    return () => {
      active = false
    }
  }, [customer, retry])

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  if (!ready) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#faf8f3]">
        <div className="text-center">
          <RefreshCw size={28} className="mx-auto animate-spin text-[#a47b4d]" />
          <p className="mt-5 font-serif text-xl text-[#29251f]">{t.loading}</p>
        </div>
      </main>
    )
  }

  if (!customer) {
    return <Navigate to="/login" replace />
  }

  const firstName = customer.name?.trim().split(/\s+/)[0] || ''

  return (
    <main className="min-h-screen bg-[#faf8f3] pb-24 text-[#29251f]">

      {/* ACCOUNT HERO */}
      <section className="mx-auto grid max-w-[1500px] overflow-hidden bg-[#f1ece3] lg:grid-cols-[1fr_auto]">

        <div className="px-6 py-14 sm:px-12 lg:px-20 lg:py-20">

          <p className="mb-7 flex items-center gap-2 text-[10px] font-semibold tracking-[3px] text-[#a47b4d]">
            <Gem size={14} />
            {t.eyebrow}
          </p>

          <h1 className="font-serif text-4xl font-normal leading-tight sm:text-6xl">
            {t.greeting}{' '}
            <em className="text-[#a47b4d]">{firstName}</em>
          </h1>

          <p className="mt-5 text-sm leading-7 text-[#898176]">
            {t.intro}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 border border-[#dfd5c7] bg-white/50 px-5 py-3">
              <UserRound size={17} className="text-[#a47b4d]" />
              <div>
                <p className="text-[9px] tracking-[1.5px] text-[#a49a8d]">
                  {t.account}
                </p>
                <p className="mt-1 text-xs font-medium">{t.member}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="group flex items-center gap-2 border border-[#d7c9b7] px-5 py-3 text-xs font-semibold text-[#6f6252] transition hover:border-[#29251f] hover:bg-[#29251f] hover:text-white"
            >
              <LogOut size={15} />
              {t.logout}
            </button>
          </div>
        </div>

        <div className="hidden min-w-[260px] items-center justify-center border-l border-[#dfd5c7] px-12 lg:flex">
          <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full border border-[#cbb99f] bg-[#faf8f3]">
            <Gem size={45} strokeWidth={1} className="text-[#a47b4d]" />
            <span className="mt-3 text-[8px] tracking-[3px] text-[#a47b4d]">
              ROYAL MEMBER
            </span>
          </div>
        </div>
      </section>

      {/* ORDERS */}
      <section className="mx-auto max-w-[1500px] px-5 pt-20 sm:px-10 lg:px-16">

        <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[#e9e3d9] pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[2.5px] text-[#a47b4d]">
              {t.account}
            </p>

            <h2 className="font-serif text-3xl sm:text-4xl">
              {t.orders}
            </h2>

            <p className="mt-3 text-sm text-[#898176]">
              {t.ordersIntro}
            </p>
          </div>

          {orders && (
            <div className="flex items-center gap-3 self-start border border-[#e9e3d9] bg-white px-5 py-3 sm:self-auto">
              <Package size={18} className="text-[#a47b4d]" />
              <span className="font-serif text-2xl">{orders.length}</span>
              <span className="text-[9px] tracking-[1.5px] text-[#898176]">
                {orders.length === 1 ? t.singular : t.plural}
              </span>
            </div>
          )}
        </div>

        {/* ERROR */}
        {error && (
          <div
            role="alert"
            className="flex flex-col gap-4 border border-red-200 bg-red-50 p-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm text-red-700">{error || t.error}</p>

            <button
              type="button"
              onClick={() => setRetry(value => value + 1)}
              className="inline-flex items-center gap-2 self-start bg-[#29251f] px-5 py-3 text-xs text-white transition hover:bg-[#a47b4d]"
            >
              {t.retry}
              <RefreshCw size={14} />
            </button>
          </div>
        )}

        {/* LOADING */}
        {!error && orders === null && (
          <div className="flex min-h-72 flex-col items-center justify-center text-center">
            <RefreshCw size={28} className="animate-spin text-[#a47b4d]" />
            <h3 className="mt-6 font-serif text-2xl">{t.loadingOrders}</h3>
          </div>
        )}

        {/* EMPTY */}
        {!error && orders?.length === 0 && (
          <div className="flex min-h-[420px] flex-col items-center justify-center bg-[#f2eee6] px-6 py-14 text-center">

            <div className="mb-8 flex h-28 w-28 items-center justify-center rounded-full border border-[#d9c8b2] bg-[#faf8f3]">
              <ShoppingBag size={39} strokeWidth={1} className="text-[#a47b4d]" />
            </div>

            <p className="mb-4 text-[9px] font-semibold tracking-[3px] text-[#a47b4d]">
              ROYAL JEWELRY
            </p>

            <h3 className="font-serif text-3xl sm:text-4xl">
              {t.emptyTitle}
            </h3>

            <p className="mt-5 max-w-md text-sm leading-7 text-[#898176]">
              {t.emptyText}
            </p>

            <Link
              to="/shop"
              className="group mt-8 inline-flex items-center gap-3 bg-[#29251f] px-7 py-4 text-[10px] font-semibold tracking-[1.5px] text-white transition hover:bg-[#a47b4d]"
            >
              {t.shop}
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        )}

        {/* ORDER LIST */}
        {!error && orders?.length > 0 && (
          <div className="space-y-6">
            {orders.map(order => (
              <article
                key={order.id}
                className="border border-[#e9e3d9] bg-white transition duration-300 hover:border-[#d2bfa5]"
              >

                {/* ORDER HEADER */}
                <div className="flex flex-col gap-5 border-b border-[#eee9e1] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6">

                  <div>
                    <p className="text-[9px] font-semibold tracking-[2px] text-[#a47b4d]">
                      {t.order}
                    </p>

                    <h3 className="mt-2 font-serif text-xl">
                      {order.orderNumber}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-5 sm:gap-8">

                    <div>
                      <p className="mb-2 flex items-center gap-2 text-[9px] tracking-[1.5px] text-[#a49a8d]">
                        <CalendarDays size={12} />
                        {t.date}
                      </p>

                      <span className="text-xs">
                        {new Date(order.createdAt).toLocaleDateString(getDateLocale(language), {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 rounded-full border border-[#e8dfd2] bg-[#faf8f3] px-4 py-2">
                      <span className="h-2 w-2 rounded-full bg-[#a47b4d]" />
                      <span className="text-[10px] font-semibold">
                        {getLocalizedStatus(order.status, t)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* ORDER ITEMS */}
                <div className="p-5 sm:px-8 sm:py-7">

                  <p className="mb-5 text-[9px] font-semibold tracking-[2px] text-[#a47b4d]">
                    {t.items}
                  </p>

                  <ul className="space-y-4">
                    {order.items.map(item => {
                      const configuration = configurationSummary(item.configuration)

                      return (
                        <li
                          key={item.id}
                          className="flex flex-col justify-between gap-2 border-b border-[#f0ece6] pb-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="text-sm font-medium text-[#38332c]">
                              <span className="mr-2 text-[#a47b4d]">
                                {item.quantity} ×
                              </span>
                              {item.name}
                            </p>

                            {configuration && (
                              <p className="mt-2 text-xs leading-6 text-[#898176]">
                                {configuration}
                              </p>
                            )}
                          </div>

                          <span className="text-sm font-medium">
                            {formatMoney(item.unitPrice * item.quantity)}
                          </span>
                        </li>
                      )
                    })}
                  </ul>

                  {/* SHIPPING AND TOTAL */}
                  <div className="mt-6 flex flex-col gap-4 sm:ml-auto sm:max-w-sm">

                    <div className="flex items-center justify-between text-xs text-[#898176]">
                      <span className="flex items-center gap-2">
                        <Truck size={15} />
                        {t.shipping}
                      </span>

                      <span>
                        {order.shipping ? formatMoney(order.shipping) : t.free}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#e9e3d9] pt-4">
                      <span className="text-xs font-semibold tracking-wide">
                        {t.total}
                      </span>

                      <span className="font-serif text-2xl text-[#a47b4d]">
                        {formatMoney(order.total)}
                      </span>
                    </div>
                  </div>

                  {/* TRACKING */}
                  {order.shipment?.trackingNumber && (
                    <div className="mt-7 flex flex-col gap-3 border-t border-[#eee9e1] pt-5 sm:flex-row sm:items-center sm:justify-between">

                      <div className="flex items-center gap-3">
                        <Truck size={18} className="text-[#a47b4d]" />

                        <div>
                          <p className="text-[9px] tracking-[1.5px] text-[#a49a8d]">
                            {t.tracking}
                          </p>

                          <p className="mt-1 text-xs font-semibold">
                            {order.shipment.trackingNumber}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs text-[#898176]">
                        {t.courier}: {order.shipment.courier || '—'}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

      </section>
    </main>
  )
}

function configurationSummary(raw) {
  if (!raw) return ''

  try {
    const configuration = typeof raw === 'string'
      ? JSON.parse(raw)
      : raw

    return [
      configuration.chainLength,
      configuration.material,
      configuration.pendant,
      configuration.designNote,
      configuration.designReference
    ]
      .filter(Boolean)
      .join(' · ')
  } catch {
    return ''
  }
}
