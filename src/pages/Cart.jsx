
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  ShieldCheck,
  Truck,
  RefreshCw,
  Gem,
  Trash2,
  Sparkles,
  LockKeyhole
} from 'lucide-react'

import { formatPrice } from '../data/products'
import { useStore } from '../context/StoreContext'
import { useLanguage } from '../context/LanguageContext'
import CartLine from '../components/cart/CartLine'
import OrderTotals from '../components/cart/OrderTotals'

const FREE_SHIPPING_LIMIT = 100

const translations = {
  en: {
    eyebrow: 'ROYAL JEWELRY / SHOPPING BAG',
    title: 'Your',
    accent: 'Shopping Bag.',
    description: 'Review your selection before proceeding to checkout.',
    loading: 'Loading products from our collection...',
    errorTitle: 'Unable to load products',
    retry: 'Try again',
    emptyTitle: 'Your bag is waiting',
    emptyDescription: 'Discover something beautiful and find the perfect piece for your style.',
    continueShopping: 'Continue shopping',
    product: 'PRODUCT',
    price: 'PRICE',
    summary: 'Order summary',
    subtotal: 'Subtotal',
    shipping: 'Shipping',
    total: 'Total',
    free: 'FREE',
    freeShipping: 'Congratulations! You qualify for free shipping.',
    shippingRemaining: 'Add',
    shippingRemainingEnd: 'more to qualify for free shipping.',
    checkout: 'Proceed to checkout',
    secure: 'Secure checkout',
    delivery: 'Careful delivery',
    quality: 'Premium quality',
    remove: 'Remove',
    savings: 'You are making a beautiful choice.',
    items: 'items',
    item: 'item',
    bagNote: 'Your selected pieces are reserved in your shopping bag.',
    freeShippingProgress: 'Free shipping progress',
    complete: 'You unlocked free shipping!',
    paymentNote: 'Your final payment details will be confirmed at checkout.'
  },

  de: {
    eyebrow: 'ROYAL JEWELRY / EINKAUFSTASCHE',
    title: 'Deine',
    accent: 'Einkaufstasche.',
    description: 'Überprüfe deine Auswahl, bevor du zur Kasse gehst.',
    loading: 'Produkte werden geladen...',
    errorTitle: 'Produkte konnten nicht geladen werden',
    retry: 'Erneut versuchen',
    emptyTitle: 'Deine Tasche wartet auf dich',
    emptyDescription: 'Entdecke etwas Schönes und finde das perfekte Schmuckstück für deinen Stil.',
    continueShopping: 'Weiter einkaufen',
    product: 'PRODUKT',
    price: 'PREIS',
    summary: 'Bestellübersicht',
    subtotal: 'Zwischensumme',
    shipping: 'Versand',
    total: 'Gesamt',
    free: 'KOSTENLOS',
    freeShipping: 'Glückwunsch! Du erhältst kostenlosen Versand.',
    shippingRemaining: 'Noch',
    shippingRemainingEnd: 'bis zum kostenlosen Versand.',
    checkout: 'Weiter zur Kasse',
    secure: 'Sicherer Checkout',
    delivery: 'Sorgfältige Lieferung',
    quality: 'Premium-Qualität',
    remove: 'Entfernen',
    savings: 'Eine wunderschöne Wahl.',
    items: 'Artikel',
    item: 'Artikel',
    bagNote: 'Deine ausgewählten Schmuckstücke befinden sich in deiner Einkaufstasche.',
    freeShippingProgress: 'Fortschritt zum kostenlosen Versand',
    complete: 'Kostenloser Versand freigeschaltet!',
    paymentNote: 'Die endgültigen Zahlungsdetails werden beim Checkout bestätigt.'
  },

  fr: {
    eyebrow: 'ROYAL JEWELRY / PANIER',
    title: 'Votre',
    accent: 'Panier.',
    description: 'Vérifiez votre sélection avant de passer à la commande.',
    loading: 'Chargement des produits...',
    errorTitle: 'Impossible de charger les produits',
    retry: 'Réessayer',
    emptyTitle: 'Votre panier vous attend',
    emptyDescription: 'Découvrez une belle pièce qui correspond parfaitement à votre style.',
    continueShopping: 'Continuer vos achats',
    product: 'PRODUIT',
    price: 'PRIX',
    summary: 'Récapitulatif',
    subtotal: 'Sous-total',
    shipping: 'Livraison',
    total: 'Total',
    free: 'GRATUIT',
    freeShipping: 'Félicitations ! Vous bénéficiez de la livraison gratuite.',
    shippingRemaining: 'Plus que',
    shippingRemainingEnd: 'pour bénéficier de la livraison gratuite.',
    checkout: 'Passer à la commande',
    secure: 'Paiement sécurisé',
    delivery: 'Livraison soignée',
    quality: 'Qualité premium',
    remove: 'Supprimer',
    savings: 'Un très beau choix.',
    items: 'articles',
    item: 'article',
    bagNote: 'Vos bijoux sélectionnés sont dans votre panier.',
    freeShippingProgress: 'Progression vers la livraison gratuite',
    complete: 'Livraison gratuite débloquée !',
    paymentNote: 'Les détails définitifs du paiement seront confirmés à la commande.'
  }
}

export default function Cart() {
  const {
    cart = [],
    productsLoaded,
    productsError,
    reloadProducts,
    updateQuantity,
    removeFromCart,
    subtotal,
    shipping,
    total
  } = useStore()

  const { language } = useLanguage()

  const lang = String(language || 'en').toLowerCase().slice(0, 2)
  const t = translations[lang] || translations.en

  const [retrying, setRetrying] = useState(false)

  const itemCount = useMemo(() => {
    return cart.reduce((sum, item) => {
      return sum + Number(item.quantity || 1)
    }, 0)
  }, [cart])

  const shippingProgress = Math.min(
    (Number(subtotal || 0) / FREE_SHIPPING_LIMIT) * 100,
    100
  )

  const remaining = Math.max(
    FREE_SHIPPING_LIMIT - Number(subtotal || 0),
    0
  )

  const qualifiesForFreeShipping = Number(subtotal || 0) >= FREE_SHIPPING_LIMIT

  const handleRetry = async () => {
    if (retrying || typeof reloadProducts !== 'function') return

    try {
      setRetrying(true)
      await reloadProducts()
    } finally {
      setRetrying(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f8f6f1] text-[#211e19]">

      {/* HEADER */}
      <section className="border-b border-[#e8e1d5]">
        <div className="mx-auto max-w-[1450px] px-5 py-12 sm:px-8 lg:px-16 lg:py-16">

          <p className="mb-6 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#a38650]">
            <Gem size={14} />
            {t.eyebrow}
          </p>

          <div className="flex flex-col justify-between gap-7 sm:flex-row sm:items-end">

            <div>
              <h1 className="font-serif text-5xl leading-tight sm:text-6xl lg:text-7xl">
                {t.title}
                <span className="block italic text-[#ad8b51]">
                  {t.accent}
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-[#827b70]">
                {t.description}
              </p>
            </div>

            <div className="flex items-center gap-3 border-t border-[#ded6c9] pt-5 sm:border-t-0 sm:pt-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#eee7da] text-[#a38650]">
                <ShoppingBag size={21} />
              </div>

              <div>
                <p className="font-serif text-2xl">
                  {String(itemCount).padStart(2, '0')}
                </p>
                <p className="text-[9px] uppercase tracking-[0.2em] text-[#928779]">
                  {itemCount === 1 ? t.item : t.items}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CART CONTENT */}
      <section className="mx-auto max-w-[1450px] px-5 py-12 sm:px-8 lg:px-16 lg:py-20">

        {!productsLoaded ? (

          /* LOADING */
          <div className="flex min-h-[400px] flex-col items-center justify-center">
            <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-full border border-[#d9c8a6]">
              <Gem size={27} className="animate-pulse text-[#a98a55]" />
            </div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#95866e]">
              {t.loading}
            </p>
          </div>

        ) : productsError ? (

          /* ERROR */
          <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#eee7da] text-[#a38650]">
              <RefreshCw size={26} />
            </div>

            <h2 className="font-serif text-3xl">
              {t.errorTitle}
            </h2>

            <p className="mt-4 max-w-md text-sm text-[#827b70]">
              {String(productsError)}
            </p>

            <button
              type="button"
              onClick={handleRetry}
              disabled={retrying}
              className="mt-8 inline-flex items-center gap-3 bg-[#211e19] px-7 py-4 text-[10px] font-semibold uppercase tracking-widest text-white transition hover:bg-[#a38650] disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={retrying ? 'animate-spin' : ''}
              />
              {t.retry}
            </button>
          </div>

        ) : cart.length === 0 ? (

          /* EMPTY CART */
          <div className="relative flex min-h-[500px] flex-col items-center justify-center overflow-hidden border border-[#e7e0d5] bg-white/50 px-6 py-16 text-center">

            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#d7c7a8]/30" />
            <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-[#d7c7a8]/30" />

            <div className="relative mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-[#eee7da] text-[#a38650]">
              <ShoppingBag size={38} strokeWidth={1.2} />

              <span className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full border-4 border-[#f8f6f1] bg-[#c6a66d] text-white">
                <Sparkles size={13} />
              </span>
            </div>

            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#a38650]">
              ROYAL JEWELRY
            </p>

            <h2 className="font-serif text-4xl sm:text-5xl">
              {t.emptyTitle}
            </h2>

            <p className="mt-5 max-w-md text-sm leading-8 text-[#827b70]">
              {t.emptyDescription}
            </p>

            <Link
              to="/shop"
              className="group mt-9 inline-flex items-center gap-4 bg-[#211e19] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#a38650]"
            >
              {t.continueShopping}
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>

        ) : (

          /* CART WITH PRODUCTS */
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_390px] xl:gap-16">

            {/* LEFT - CART ITEMS */}
            <section>

              <div className="mb-7 flex items-center justify-between border-b border-[#ded6c9] pb-5">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a38650]">
                    YOUR SELECTION
                  </p>
                  <h2 className="mt-2 font-serif text-2xl">
                    {t.items}
                  </h2>
                </div>

                <span className="text-xs text-[#928779]">
                  {String(cart.length).padStart(2, '0')} {t.items}
                </span>
              </div>

              <div className="mb-5 hidden grid-cols-[1fr_130px] border-b border-[#e5ded2] pb-4 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#928779] sm:grid">
                <span>{t.product}</span>
                <span className="text-right">{t.price}</span>
              </div>

              <div className="divide-y divide-[#e8e1d5]">
                {cart.map((item) => {
                  const lineKey =
                    item.cartKey ||
                    `${item.id}:${JSON.stringify(item.configuration || null)}`

                  return (
                    <div
                      key={lineKey}
                      className="py-6 first:pt-0"
                    >
                      <CartLine
                        item={item}
                        onQuantity={(quantity) => {
                          updateQuantity(lineKey, quantity)
                        }}
                        onRemove={() => {
                          removeFromCart(lineKey)
                        }}
                      />
                    </div>
                  )
                })}
              </div>

              {/* SHIPPING PROGRESS */}
              <div className="mt-10 border border-[#e7e0d5] bg-white/60 p-6 sm:p-8">

                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#eee7da] text-[#a38650]">
                    <Truck size={22} />
                  </div>

                  <div>
                    <p className="font-serif text-lg">
                      {qualifiesForFreeShipping
                        ? t.complete
                        : `${t.shippingRemaining} ${formatPrice(remaining)} ${t.shippingRemainingEnd}`}
                    </p>

                    <p className="mt-1 text-xs text-[#928779]">
                      {t.freeShippingProgress}
                    </p>
                  </div>
                </div>

                <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-[#e9e2d6]">
                  <div
                    className="h-full rounded-full bg-[#b2945e] transition-all duration-500"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>

              <Link
                to="/shop"
                className="group mt-8 inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#81796e] transition hover:text-[#a38650]"
              >
                <ArrowLeft
                  size={15}
                  className="transition-transform group-hover:-translate-x-1"
                />
                {t.continueShopping}
              </Link>
            </section>

            {/* RIGHT - ORDER SUMMARY */}
            <aside className="lg:sticky lg:top-8">

              <div className="border border-[#e5ded2] bg-white p-6 sm:p-8">

                <div className="mb-8 flex items-center justify-between border-b border-[#e8e1d5] pb-6">
                  <h2 className="font-serif text-2xl">
                    {t.summary}
                  </h2>

                  <Gem
                    size={21}
                    className="text-[#b2945e]"
                    strokeWidth={1.3}
                  />
                </div>

                <OrderTotals
                  subtotal={subtotal}
                  shipping={shipping}
                  total={total}
                />

                {/* SHIPPING MESSAGE */}
                <div className="mt-7 border-y border-[#e8e1d5] py-5">
                  <div className="flex items-start gap-3">
                    <Truck
                      size={18}
                      className="mt-0.5 shrink-0 text-[#a38650]"
                    />

                    <p className="text-xs leading-6 text-[#827b70]">
                      {qualifiesForFreeShipping
                        ? t.freeShipping
                        : `${t.shippingRemaining} ${formatPrice(remaining)} ${t.shippingRemainingEnd}`}
                    </p>
                  </div>
                </div>

                {/* CHECKOUT */}
                <Link
                  to="/checkout"
                  className="group mt-8 flex w-full items-center justify-center gap-4 bg-[#211e19] px-5 py-5 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-white transition duration-300 hover:bg-[#a38650]"
                >
                  {t.checkout}

                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <div className="mt-5 flex items-center justify-center gap-2 text-[9px] uppercase tracking-[0.16em] text-[#928779]">
                  <LockKeyhole size={13} />
                  {t.secure}
                </div>

                <p className="mt-6 text-center text-[10px] leading-6 text-[#9a9184]">
                  {t.paymentNote}
                </p>
              </div>

              {/* TRUST ITEMS */}
              <div className="mt-5 grid grid-cols-2 gap-3">

                <div className="flex items-center gap-3 border border-[#e7e0d5] bg-white/60 p-4">
                  <ShieldCheck
                    size={19}
                    className="shrink-0 text-[#a38650]"
                  />
                  <span className="text-[9px] font-semibold uppercase tracking-wider text-[#827b70]">
                    {t.secure}
                  </span>
                </div>

                <div className="flex items-center gap-3 border border-[#e7e0d5] bg-white/60 p-4">
                  <Gem
                    size={19}
                    className="shrink-0 text-[#a38650]"
                  />
                  <span className="text-[9px] font-semibold uppercase tracking-wider text-[#827b70]">
                    {t.quality}
                  </span>
                </div>

              </div>
            </aside>
          </div>
        )}
      </section>
    </main>
  )
}
