
import { useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpDown,
  BadgePercent,
  Gem,
  RefreshCw,
  Sparkles,
  Tag,
  TrendingDown,
  Crown,
  ShieldCheck,
  Clock3
} from 'lucide-react'

import { useStore } from '../context/StoreContext'
import { useLanguage } from '../context/LanguageContext'
import ProductCard from '../components/products/ProductCard'

const SORT_OPTIONS = [
  { value: 'savings', key: 'offersBestSaving' },
  { value: 'discount', key: 'offersBiggestDiscount' },
  { value: 'low', key: 'lowHigh' },
  { value: 'high', key: 'highLow' }
]

const getDiscount = (product) => {
  const original = Number(product.compareAt)
  const current = Number(product.price)

  if (
    !Number.isFinite(original) ||
    !Number.isFinite(current) ||
    original <= 0 ||
    current < 0 ||
    original <= current
  ) {
    return 0
  }

  return Math.round(((original - current) / original) * 100)
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 2
  }).format(price)
}

export default function Offers() {
  const {
    products = [],
    productsLoaded,
    productsError,
    reloadProducts
  } = useStore()

  const { t } = useLanguage()

  const [sort, setSort] = useState('savings')
  const [retrying, setRetrying] = useState(false)

  const offers = useMemo(() => {
    const filtered = products.filter((product) => {
      const price = Number(product.price)
      const compareAt = Number(product.compareAt)

      return (
        Number.isFinite(price) &&
        Number.isFinite(compareAt) &&
        price >= 0 &&
        compareAt > price
      )
    })

    return [...filtered].sort((a, b) => {
      const priceA = Number(a.price)
      const priceB = Number(b.price)

      const savingA = Number(a.compareAt) - priceA
      const savingB = Number(b.compareAt) - priceB

      switch (sort) {
        case 'low':
          return priceA - priceB

        case 'high':
          return priceB - priceA

        case 'discount':
          return getDiscount(b) - getDiscount(a)

        case 'savings':
        default:
          return savingB - savingA
      }
    })
  }, [products, sort])

  const totalSavings = useMemo(() => {
    return offers.reduce((total, product) => {
      return total + Number(product.compareAt) - Number(product.price)
    }, 0)
  }, [offers])

  const bestDiscount = useMemo(() => {
    return offers.reduce((highest, product) => {
      return Math.max(highest, getDiscount(product))
    }, 0)
  }, [offers])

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
    <main className="min-h-screen overflow-hidden bg-[#f8f6f1] text-[#201d19]">

      {/* HERO */}
      <section className="relative mx-auto max-w-[1600px] px-5 pb-16 pt-10 sm:px-8 lg:px-16 lg:pb-24 lg:pt-16">

        {/* Background decoration */}
        <div className="pointer-events-none absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-[#d8c49b]/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-[300px] w-[300px] rounded-full bg-[#e9dfca]/50 blur-3xl" />

        <div className="relative grid min-h-[570px] items-center gap-14 lg:grid-cols-2">

          {/* Hero content */}
          <div className="relative z-10 max-w-2xl">

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#c9b58b]/50 bg-white/60 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#947747]">
              <Sparkles size={14} />
              {t('offersEyebrow')}
            </div>

            <h1 className="font-serif text-5xl font-normal leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl xl:text-[88px]">
              {t('offersTitleLead')}
              <span className="mt-2 block italic text-[#ad8b51]">
                {t('offersTitleAccent')}
              </span>
            </h1>

            <p className="mt-8 max-w-lg text-sm leading-8 text-[#777168] sm:text-base">
              {t('offersIntro')}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-5">

              <a
                href="#offer-products"
                className="group inline-flex items-center gap-4 bg-[#211e19] px-7 py-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition duration-300 hover:bg-[#ad8b51]"
              >
                {t('offersCta')}

                <ArrowDown
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-y-1"
                />
              </a>

              <div className="flex items-center gap-2 text-xs text-[#827b70]">
                <ShieldCheck size={17} className="text-[#ad8b51]" />
                Premium quality
              </div>
            </div>

            <div className="mt-16 flex flex-wrap items-center gap-5 border-t border-[#ded8cc] pt-7 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8a8174]">
              <span>ROYAL JEWELRY</span>
              <span className="h-1 w-1 rounded-full bg-[#b39561]" />
              <span>{t('offersLimited')}</span>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto flex aspect-square w-full max-w-[550px] items-center justify-center">

            <div className="absolute inset-[5%] rounded-full border border-[#c8b48b]/40" />
            <div className="absolute inset-[12%] rounded-full border border-dashed border-[#c8b48b]/60" />
            <div className="absolute inset-[20%] rounded-full bg-gradient-to-br from-[#eee4d0] via-[#e5d7bb] to-[#c6ad7f] shadow-[0_30px_100px_rgba(119,92,49,0.12)]" />

            <div className="absolute inset-[27%] overflow-hidden rounded-full border border-white/60 bg-[#e7dcc7]">
              <img
                src="https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85"
                alt="Elegant gold jewelry collection"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#211e19]/40 via-transparent to-transparent" />
            </div>

            <div className="absolute right-[3%] top-[15%] flex h-20 w-20 flex-col items-center justify-center rounded-full bg-[#211e19] text-white shadow-xl sm:h-24 sm:w-24">
              <Sparkles size={17} className="mb-1 text-[#d8bc83]" />
              <span className="text-[9px] font-semibold uppercase tracking-widest">
                Royal
              </span>
              <span className="text-[8px] tracking-widest text-[#d8bc83]">
                EDITION
              </span>
            </div>

            <div className="absolute bottom-[12%] left-[1%] flex items-center gap-3 border border-[#e4d9c5] bg-[#faf8f3] p-4 shadow-xl sm:p-5">
              <div className="flex h-10 w-10 items-center justify-center bg-[#eee5d5] text-[#a38650]">
                <Gem size={21} />
              </div>

              <div>
                <p className="font-serif text-sm">Timeless elegance</p>
                <p className="mt-1 text-[9px] uppercase tracking-widest text-[#928779]">
                  Royal Jewelry
                </p>
              </div>
            </div>

            <div className="absolute left-[8%] top-[20%] h-3 w-3 rounded-full bg-[#b89a64] shadow-[0_0_20px_#b89a64]" />
            <div className="absolute bottom-[20%] right-[10%] h-2 w-2 rounded-full bg-[#b89a64]" />

            <div className="absolute bottom-[3%] right-[5%] font-serif text-xs italic tracking-widest text-[#9b8969]">
              ROYAL SALE EDITION
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="border-y border-[#e8e1d5] bg-[#f1ede5]">
        <div className="mx-auto grid max-w-[1400px] grid-cols-1 divide-y divide-[#ddd4c5] px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 lg:px-16">

          <div className="flex items-center gap-4 py-7 sm:px-7 lg:py-9">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#a98a55]">
              <BadgePercent size={22} />
            </div>
            <div>
              <h3 className="font-serif text-lg">Exclusive prices</h3>
              <p className="mt-1 text-xs text-[#8b8377]">
                Special prices on selected pieces
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 py-7 sm:px-7 lg:py-9">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#a98a55]">
              <Gem size={22} />
            </div>
            <div>
              <h3 className="font-serif text-lg">Premium selection</h3>
              <p className="mt-1 text-xs text-[#8b8377]">
                Discover timeless jewelry designs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 py-7 sm:px-7 lg:py-9">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#a98a55]">
              <Clock3 size={22} />
            </div>
            <div>
              <h3 className="font-serif text-lg">Limited offers</h3>
              <p className="mt-1 text-xs text-[#8b8377]">
                Selected offers while available
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* PRODUCT COLLECTION */}
      <section
        id="offer-products"
        className="mx-auto max-w-[1600px] scroll-mt-10 px-5 py-20 sm:px-8 lg:px-16 lg:py-28"
      >

        {/* Section heading */}
        <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">

          <div className="max-w-2xl">
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#a38650]">
              {t('offersCollectionEyebrow')}
            </p>

            <h2 className="font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
              {t('offersCollectionTitle')}
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-[#827b70]">
              {t('offersCollectionIntro')}
            </p>
          </div>

          {/* Sorting */}
          <div className="flex w-full flex-col gap-2 sm:w-auto">
            <label
              htmlFor="offers-sort"
              className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#928779]"
            >
              <ArrowUpDown size={14} />
              {t('sortProducts')}
            </label>

            <select
              id="offers-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="min-w-[220px] cursor-pointer appearance-none border border-[#ddd4c5] bg-white px-5 py-4 text-xs text-[#373129] outline-none transition focus:border-[#ad8b51]"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.key)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="flex items-center justify-between border border-[#e7e0d5] bg-white/60 p-5">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#938979]">
                Available offers
              </p>
              <p className="mt-2 font-serif text-3xl">
                {String(offers.length).padStart(2, '0')}
              </p>
            </div>
            <Tag size={23} className="text-[#b2945e]" />
          </div>

          <div className="flex items-center justify-between border border-[#e7e0d5] bg-white/60 p-5">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#938979]">
                Best discount
              </p>
              <p className="mt-2 font-serif text-3xl">
                {bestDiscount}%
              </p>
            </div>
            <TrendingDown size={23} className="text-[#b2945e]" />
          </div>

          <div className="flex items-center justify-between border border-[#e7e0d5] bg-white/60 p-5">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#938979]">
                Potential savings
              </p>
              <p className="mt-2 font-serif text-3xl">
                {formatPrice(totalSavings)}
              </p>
            </div>
            <Sparkles size={23} className="text-[#b2945e]" />
          </div>
        </div>

        {/* Loading */}
        {!productsLoaded ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-5">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#e5dccb] border-t-[#a38650]" />
            <p className="text-xs uppercase tracking-[0.2em] text-[#8b8377]">
              {t('catalogLoading')}
            </p>
          </div>

        ) : productsError ? (

          /* Error */
          <div className="flex min-h-[300px] flex-col items-center justify-center border border-[#e7e0d5] bg-white/60 px-6 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#f1ede5] text-[#a38650]">
              <RefreshCw size={25} />
            </div>

            <h3 className="font-serif text-2xl">
              {t('catalogError')}
            </h3>

            <button
              type="button"
              onClick={handleRetry}
              disabled={retrying}
              className="mt-6 inline-flex items-center gap-3 bg-[#211e19] px-6 py-4 text-[10px] font-semibold uppercase tracking-widest text-white transition hover:bg-[#a38650] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={14}
                className={retrying ? 'animate-spin' : ''}
              />
              {t('retry')}
            </button>
          </div>

        ) : offers.length > 0 ? (

          /* Products */
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
            {offers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>

        ) : (

          /* Empty state */
          <div className="flex min-h-[350px] flex-col items-center justify-center border border-[#e7e0d5] bg-white/50 px-6 text-center">

            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#eee7da] text-[#a38650]">
              <Tag size={30} strokeWidth={1.3} />
            </div>

            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a38650]">
              ROYAL JEWELRY
            </p>

            <h3 className="font-serif text-3xl">
              {t('offersEmpty')}
            </h3>

            <p className="mt-4 max-w-md text-sm leading-7 text-[#827b70]">
              {t('offersCollectionIntro')}
            </p>
          </div>
        )}
      </section>

      {/* BOTTOM CTA */}
      <section className="relative overflow-hidden bg-[#211e19] px-5 py-20 text-center text-white sm:px-8 lg:py-28">

        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full border border-[#c5a875]/20" />
        <div className="absolute -bottom-48 -right-20 h-[450px] w-[450px] rounded-full border border-[#c5a875]/20" />

        <div className="relative mx-auto max-w-2xl">
          <Crown
            size={30}
            strokeWidth={1.2}
            className="mx-auto mb-7 text-[#c6a66d]"
          />

          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#c6a66d]">
            ROYAL JEWELRY
          </p>

          <h2 className="mt-5 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
            Discover your next
            <span className="block italic text-[#c6a66d]">
              timeless piece.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-lg text-sm leading-7 text-white/55">
            Explore our jewelry collection and find something special for every occasion.
          </p>

          <a
            href="/shop"
            className="group mt-9 inline-flex items-center gap-4 bg-[#c6a66d] px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#211e19] transition hover:bg-white"
          >
            Explore collection
            <ArrowRight
              size={15}
              className="transition-transform group-hover:translate-x-1"
            />
          </a>
        </div>
      </section>

    </main>
  )
}
