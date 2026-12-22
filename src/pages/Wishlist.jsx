
import { useMemo } from 'react'
import {
  Heart,
  ArrowRight,
  Sparkles,
  Gem,
  RefreshCw,
  ShoppingBag
} from 'lucide-react'

import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { useLanguage } from '../context/LanguageContext'
import ProductCard from '../components/products/ProductCard'

const translations = {
  sq: {
    eyebrow: 'KOLEKSIONI YT PERSONAL',
    title: 'Gjërat që',
    accent: 'dashuron.',
    intro: 'Një hapësirë personale për bizhuteritë që të kanë rrëmbyer zemrën. Ruaji të preferuarat dhe rikthehu tek ato kur të duash.',
    one: 'PRODUKT I RUAJTUR',
    many: 'PRODUKTE TË RUAJTURA',
    collection: 'LISTA JOTE',
    collectionTitle: 'Koleksioni',
    collectionAccent: 'personal',
    collectionIntro: 'Pjesët e përzgjedhura me kujdes nga ti.',
    continue: 'Vazhdo blerjet',
    items: 'PRODUKTE',
    loading: 'Duke përgatitur koleksionin...',
    loadingText: 'Po ngarkojmë produktet e tua të preferuara.',
    error: 'Nuk mundëm t’i ngarkojmë produktet.',
    retry: 'Provo përsëri',
    emptyEyebrow: 'NJË HAPËSIRË PËR DASHURI',
    emptyTitle: 'Historia jote',
    emptyAccent: 'fillon këtu.',
    emptyText: 'Ende nuk ke ruajtur asnjë bizhuteri. Eksploro koleksionin tonë dhe shto pjesët që të pëlqejnë në listën tënde personale.',
    explore: 'Eksploro koleksionin',
    footer: 'GJEJ DIÇKA QË DO TË DASHUROSH'
  },

  en: {
    eyebrow: 'YOUR PERSONAL COLLECTION',
    title: 'Things you',
    accent: 'love.',
    intro: 'A personal space for the jewellery that has captured your heart. Save your favourites and come back to them whenever you like.',
    one: 'SAVED ITEM',
    many: 'SAVED ITEMS',
    collection: 'YOUR WISHLIST',
    collectionTitle: 'Your personal',
    collectionAccent: 'collection',
    collectionIntro: 'Beautiful pieces carefully selected by you.',
    continue: 'Continue shopping',
    items: 'ITEMS',
    loading: 'Preparing your collection...',
    loadingText: 'We are loading your favourite pieces.',
    error: 'We could not load your products.',
    retry: 'Try again',
    emptyEyebrow: 'A LITTLE SPACE FOR LOVE',
    emptyTitle: 'Your story',
    emptyAccent: 'starts here.',
    emptyText: 'You have not saved any jewellery yet. Explore our collection and add the pieces you love to your personal wishlist.',
    explore: 'Explore collection',
    footer: 'FIND SOMETHING YOU WILL LOVE'
  },

  de: {
    eyebrow: 'DEINE PERSÖNLICHE KOLLEKTION',
    title: 'Die Dinge, die du',
    accent: 'liebst.',
    intro: 'Ein persönlicher Ort für Schmuckstücke, die dein Herz erobert haben. Speichere deine Favoriten und entdecke sie jederzeit wieder.',
    one: 'GESPEICHERTES PRODUKT',
    many: 'GESPEICHERTE PRODUKTE',
    collection: 'DEINE MERKLISTE',
    collectionTitle: 'Deine persönliche',
    collectionAccent: 'Kollektion',
    collectionIntro: 'Wunderschöne Schmuckstücke, von dir ausgewählt.',
    continue: 'Weiter einkaufen',
    items: 'PRODUKTE',
    loading: 'Deine Kollektion wird vorbereitet...',
    loadingText: 'Wir laden deine Lieblingsstücke.',
    error: 'Deine Produkte konnten nicht geladen werden.',
    retry: 'Erneut versuchen',
    emptyEyebrow: 'EIN KLEINER ORT FÜR LIEBE',
    emptyTitle: 'Deine Geschichte',
    emptyAccent: 'beginnt hier.',
    emptyText: 'Du hast noch keine Schmuckstücke gespeichert. Entdecke unsere Kollektion und füge deine Lieblingsstücke zu deiner persönlichen Merkliste hinzu.',
    explore: 'Kollektion entdecken',
    footer: 'FINDE ETWAS, DAS DU LIEBEN WIRST'
  },

  fr: {
    eyebrow: 'VOTRE COLLECTION PERSONNELLE',
    title: 'Les pièces que vous',
    accent: 'aimez.',
    intro: 'Un espace personnel dédié aux bijoux qui vous ont séduit. Enregistrez vos favoris et retrouvez-les quand vous le souhaitez.',
    one: 'ARTICLE ENREGISTRÉ',
    many: 'ARTICLES ENREGISTRÉS',
    collection: 'VOTRE LISTE DE SOUHAITS',
    collectionTitle: 'Votre collection',
    collectionAccent: 'personnelle',
    collectionIntro: 'De magnifiques pièces soigneusement choisies par vous.',
    continue: 'Continuer vos achats',
    items: 'ARTICLES',
    loading: 'Préparation de votre collection...',
    loadingText: 'Nous chargeons vos bijoux préférés.',
    error: 'Impossible de charger vos produits.',
    retry: 'Réessayer',
    emptyEyebrow: 'UN PETIT ESPACE POUR VOS ENVIES',
    emptyTitle: 'Votre histoire',
    emptyAccent: 'commence ici.',
    emptyText: 'Vous n’avez pas encore enregistré de bijoux. Découvrez notre collection et ajoutez vos pièces préférées à votre liste personnelle.',
    explore: 'Découvrir la collection',
    footer: 'TROUVEZ LE BIJOU QUI VOUS FERA CRAQUER'
  }
}

export default function Wishlist() {
  const {
    products,
    productsLoaded,
    productsError,
    reloadProducts,
    wishlist
  } = useStore()

  const { language } = useLanguage()
  const t = translations[language] || translations.en

  const saved = useMemo(() => {
    const ids = new Set(wishlist)
    return products.filter(product => ids.has(product.id))
  }, [products, wishlist])

  const count = saved.length

  return (
    <main className="min-h-screen bg-[#fcfaf6] pb-24 text-[#29251f]">

      {/* Hero */}
      <section className="relative mx-auto grid max-w-[1500px] overflow-hidden bg-[#f3eee5] lg:min-h-[440px] lg:grid-cols-2">

        <div className="relative z-10 flex flex-col justify-center px-6 py-16 sm:px-12 lg:px-20 lg:py-20">

          <p className="mb-7 flex items-center gap-2 text-[10px] font-semibold tracking-[3px] text-[#a47b4d]">
            <Sparkles size={14} />
            {t.eyebrow}
          </p>

          <h1 className="max-w-xl font-serif text-5xl font-normal leading-[1.12] tracking-tight sm:text-6xl lg:text-7xl">
            {t.title}{' '}
            <em className="font-normal text-[#a47b4d]">{t.accent}</em>
          </h1>

          <p className="mt-7 max-w-lg text-sm leading-8 text-[#81796e] sm:text-base">
            {t.intro}
          </p>

          <div className="mt-12 flex max-w-sm items-center justify-between border-t border-[#ded5c8] pt-5">

            <div className="flex items-center gap-4">
              <span className="font-serif text-4xl text-[#a47b4d]">
                {String(count).padStart(2, '0')}
              </span>

              <span className="max-w-28 text-[9px] font-semibold leading-5 tracking-[1.5px] text-[#82786b]">
                {count === 1 ? t.one : t.many}
              </span>
            </div>

            <Heart
              size={43}
              strokeWidth={1}
              className="text-[#a47b4d]"
            />
          </div>
        </div>

        {/* Decorative artwork */}
        <div className="relative hidden min-h-[400px] items-center justify-center overflow-hidden lg:flex">

          <div className="absolute h-[350px] w-[350px] rounded-full border border-[#d7c8b4]" />
          <div className="absolute h-[270px] w-[270px] rounded-full border border-[#d7c8b4]" />
          <div className="absolute h-[190px] w-[190px] rounded-full border border-[#d7c8b4]" />

          <div className="relative flex h-36 w-36 flex-col items-center justify-center rounded-full border border-[#c6ad8d] bg-[#f8f5ef] shadow-[0_20px_70px_rgba(100,75,40,0.08)]">
            <Gem size={43} strokeWidth={1} className="text-[#a47b4d]" />
            <Heart size={18} strokeWidth={1.2} className="mt-2 text-[#a47b4d]" />
          </div>

          <span className="absolute bottom-12 text-[9px] tracking-[3px] text-[#a47b4d]">
            ROYAL JEWELRY · YOUR SELECTION
          </span>
        </div>
      </section>

      {/* Collection */}
      <section className="mx-auto max-w-[1500px] px-5 pt-20 sm:px-10 lg:px-16">

        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-[#e9e3d9] pb-8 sm:flex-row sm:items-end">

          <div>
            <p className="mb-3 text-[10px] font-semibold tracking-[2.5px] text-[#a47b4d]">
              {t.collection}
            </p>

            <h2 className="font-serif text-3xl font-normal sm:text-4xl">
              {t.collectionTitle}{' '}
              <em className="text-[#a47b4d]">{t.collectionAccent}</em>
            </h2>

            <p className="mt-3 text-sm text-[#898176]">
              {t.collectionIntro}
            </p>
          </div>

          {count > 0 && (
            <Link
              to="/shop"
              className="group inline-flex items-center gap-3 self-start text-xs font-semibold tracking-wide text-[#a47b4d] transition hover:text-[#29251f] sm:self-auto"
            >
              {t.continue}
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          )}
        </div>

        {!productsLoaded ? (

          <div className="flex min-h-72 flex-col items-center justify-center text-center">
            <RefreshCw size={28} className="animate-spin text-[#a47b4d]" />
            <h3 className="mt-6 font-serif text-2xl">{t.loading}</h3>
            <p className="mt-2 text-sm text-[#898176]">{t.loadingText}</p>
          </div>

        ) : productsError ? (

          <div className="flex min-h-72 flex-col items-center justify-center text-center">
            <Heart size={32} className="text-[#a47b4d]" />
            <h3 className="mt-5 font-serif text-2xl">{t.error}</h3>
            <p className="mt-3 max-w-md text-sm text-[#898176]">{productsError}</p>

            <button
              type="button"
              onClick={() => reloadProducts()}
              className="mt-7 inline-flex items-center gap-2 bg-[#29251f] px-7 py-3.5 text-xs font-semibold tracking-wide text-white transition hover:bg-[#a47b4d]"
            >
              {t.retry}
              <RefreshCw size={14} />
            </button>
          </div>

        ) : count > 0 ? (

          <>
            <div className="mb-6 flex items-center justify-between text-[9px] font-semibold tracking-[2px] text-[#a49a8d]">
              <span>{String(count).padStart(2, '0')} {t.items}</span>
              <span>ROYAL JEWELRY</span>
            </div>

            <div className="product-grid">
              {saved.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          </>

        ) : (

          <div className="relative flex min-h-[480px] flex-col items-center justify-center overflow-hidden bg-[#f5f1e9] px-6 py-16 text-center">

            <div className="relative mb-9 flex h-32 w-32 items-center justify-center rounded-full border border-[#d9c8b2] bg-[#faf8f3]">
              <div className="absolute inset-3 rounded-full border border-[#e7ded1]" />
              <Heart size={43} strokeWidth={1} className="text-[#a47b4d]" />
              <Sparkles size={17} className="absolute right-3 top-3 text-[#a47b4d]" />
            </div>

            <p className="mb-4 text-[9px] font-semibold tracking-[3px] text-[#a47b4d]">
              {t.emptyEyebrow}
            </p>

            <h2 className="font-serif text-3xl font-normal sm:text-5xl">
              {t.emptyTitle}{' '}
              <em className="text-[#a47b4d]">{t.emptyAccent}</em>
            </h2>

            <p className="mt-6 max-w-lg text-sm leading-8 text-[#898176]">
              {t.emptyText}
            </p>

            <Link
              to="/shop"
              className="group mt-9 inline-flex items-center gap-3 bg-[#29251f] px-8 py-4 text-[10px] font-semibold tracking-[1.5px] text-white transition duration-300 hover:bg-[#a47b4d]"
            >
              <ShoppingBag size={15} />
              {t.explore}
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <span className="mt-10 text-[8px] tracking-[3px] text-[#a49a8d]">
              {t.footer}
            </span>
          </div>
        )}
      </section>
    </main>
  )
}
