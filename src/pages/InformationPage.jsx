
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Search,
  Gem,
  RefreshCw,
} from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'

import { api } from '../lib/api'
import { categories as catalogCategories } from '../data/products'
import { useLanguage } from '../context/LanguageContext'
import '../styles/pages.css'

// ============================================
// ABOUT PAGE TRANSLATIONS
// ============================================

const aboutPages = {
  en: {
    eyebrow: 'THE ROYAL STORY',
    title: <>Elegance is <em>timeless.</em></>,
    intro: 'For over 20 years, we have celebrated the beauty of gold and fine jewellery, creating pieces that become part of your most meaningful moments.',
    storyLabel: 'OUR HERITAGE',
    storyTitle: <>A passion for beauty.<br />A legacy of craftsmanship.</>,
    storyBody: 'Our journey began with a simple belief: jewellery is more than an accessory. It is an expression of personality, a symbol of love and a memory that lasts. With two decades of experience working with gold, we bring together traditional craftsmanship, carefully selected designs and a genuine passion for every detail.',
    experience: 'YEARS OF EXPERIENCE',
    experienceNumber: '20+',
    valuesLabel: 'WHAT MAKES US ROYAL',
    valuesTitle: 'More than jewellery. An experience.',
    sections: [
      {
        number: '01',
        title: 'Timeless Elegance',
        description: 'We believe true elegance never goes out of style. Our selection brings together timeless silhouettes and contemporary details.'
      },
      {
        number: '02',
        title: 'Made for Every Moment',
        description: 'From everyday essentials to meaningful gifts, we help you find jewellery that celebrates your story.'
      },
      {
        number: '03',
        title: 'Passion in Every Detail',
        description: 'Quality, thoughtful selection and attention to detail are at the heart of everything we do.'
      }
    ],
    quote: 'Some moments deserve to shine forever.',
    ctaTitle: <>Find something <em>extraordinary.</em></>,
    ctaText: 'Explore our collection and discover jewellery that feels as special as the moments you celebrate.',
    ctaButton: 'EXPLORE COLLECTION'
  },

  de: {
    eyebrow: 'DIE GESCHICHTE VON ROYAL',
    title: <>Eleganz ist <em>zeitlos.</em></>,
    intro: 'Seit über 20 Jahren feiern wir die Schönheit von Gold und edlem Schmuck und schaffen Stücke für die bedeutendsten Momente des Lebens.',
    storyLabel: 'UNSERE TRADITION',
    storyTitle: <>Eine Leidenschaft für Schönheit.<br />Eine Tradition der Handwerkskunst.</>,
    storyBody: 'Unsere Geschichte begann mit einer einfachen Überzeugung: Schmuck ist mehr als ein Accessoire. Er ist Ausdruck der Persönlichkeit, ein Symbol der Liebe und eine Erinnerung, die bleibt. Mit zwei Jahrzehnten Erfahrung in der Goldverarbeitung verbinden wir traditionelles Handwerk, sorgfältig ausgewählte Designs und echte Liebe zum Detail.',
    experience: 'JAHRE ERFAHRUNG',
    experienceNumber: '20+',
    valuesLabel: 'WAS ROYAL BESONDERS MACHT',
    valuesTitle: 'Mehr als Schmuck. Ein Erlebnis.',
    sections: [
      {
        number: '01',
        title: 'Zeitlose Eleganz',
        description: 'Wahre Eleganz kommt nie aus der Mode. Unsere Auswahl vereint zeitlose Formen mit modernen Details.'
      },
      {
        number: '02',
        title: 'Für jeden besonderen Moment',
        description: 'Von Schmuck für den Alltag bis zu besonderen Geschenken – wir helfen Ihnen, das passende Schmuckstück zu finden.'
      },
      {
        number: '03',
        title: 'Leidenschaft für jedes Detail',
        description: 'Qualität, sorgfältige Auswahl und Liebe zum Detail stehen im Mittelpunkt unserer Arbeit.'
      }
    ],
    quote: 'Manche Momente verdienen es, für immer zu glänzen.',
    ctaTitle: <>Entdecken Sie etwas <em>Besonderes.</em></>,
    ctaText: 'Entdecken Sie unsere Kollektion und finden Sie Schmuck, der Ihre besonderen Momente begleitet.',
    ctaButton: 'KOLLEKTION ENTDECKEN'
  },

  fr: {
    eyebrow: 'L’HISTOIRE DE ROYAL',
    title: <>L’élégance est <em>intemporelle.</em></>,
    intro: 'Depuis plus de 20 ans, nous célébrons la beauté de l’or et des bijoux raffinés en créant des pièces qui accompagnent vos plus beaux moments.',
    storyLabel: 'NOTRE HÉRITAGE',
    storyTitle: <>Une passion pour la beauté.<br />Un savoir-faire qui traverse le temps.</>,
    storyBody: 'Notre histoire repose sur une conviction simple : un bijou est bien plus qu’un accessoire. Il exprime une personnalité, symbolise un amour et conserve des souvenirs précieux. Forts de vingt années d’expérience dans le travail de l’or, nous associons savoir-faire traditionnel, créations soigneusement sélectionnées et véritable passion du détail.',
    experience: 'ANNÉES D’EXPÉRIENCE',
    experienceNumber: '20+',
    valuesLabel: 'L’ESPRIT ROYAL',
    valuesTitle: 'Plus que des bijoux. Une expérience.',
    sections: [
      {
        number: '01',
        title: 'Une élégance intemporelle',
        description: 'Nous croyons que la véritable élégance ne se démode jamais. Notre sélection associe formes intemporelles et détails contemporains.'
      },
      {
        number: '02',
        title: 'Pour chaque instant',
        description: 'Des bijoux du quotidien aux cadeaux précieux, nous vous aidons à trouver une pièce qui raconte votre histoire.'
      },
      {
        number: '03',
        title: 'La passion du détail',
        description: 'La qualité, la sélection minutieuse et le souci du détail sont au cœur de tout ce que nous faisons.'
      }
    ],
    quote: 'Certains moments méritent de briller pour toujours.',
    ctaTitle: <>Découvrez quelque chose d’<em>exceptionnel.</em></>,
    ctaText: 'Explorez notre collection et découvrez des bijoux aussi précieux que vos plus beaux souvenirs.',
    ctaButton: 'DÉCOUVRIR LA COLLECTION'
  }
}

// ============================================
// INFORMATION PAGES
// ============================================

const pages = {
  about: {
    title: <>Për ne <em>Royal Jewelry</em></>,
    eyebrow: 'FILOZOFIA ROYAL',
    intro: 'Bizhuteri të përzgjedhura me kujdes, për momentet që meritojnë të kujtohen.',
    sections: [
      ['Elegancë që zgjat', 'Royal Jewelry bashkon forma të përjetshme me detaje bashkëkohore. Çdo pjesë zgjidhet për cilësinë, komoditetin dhe shkëlqimin e saj.'],
      ['Për çdo moment', 'Nga dhuratat personale te pjesët e përditshme, koleksioni ynë është krijuar që t’i shoqërojë momentet e rëndësishme.'],
      ['Kujdes në çdo detaj', 'Besojmë se bukuria e një bizhuterie qëndron edhe në detajet më të vogla. Prandaj i kushtojmë rëndësi përzgjedhjes, paraqitjes dhe përvojës së çdo klienti.']
    ]
  },


  new: {
    title: <>Të <em>rejat</em></>,
    eyebrow: 'SAPO MBËRRITËN',
    intro: 'Zbulo pjesët më të reja të koleksionit Royal.',
    collection: 'new'
  },

  best: {
    title: <>Më të <em>pëlqyerat</em></>,
    eyebrow: 'ZGJEDHJET E KLIENTËVE',
    intro: 'Pjesë të preferuara që dallohen për stilin e tyre.',
    collection: 'best'
  },

  offers: {
    title: <>Oferta <em>speciale</em></>,
    eyebrow: 'MOMENTI PËR TË SHKËLQYER',
    intro: 'Shfleto pjesët e koleksionit me çmim të reduktuar.',
    collection: 'offers'
  },

  categories: {
    title: <>Kategoritë <em>tona</em></>,
    eyebrow: 'GJEJ STILIN TËND',
    intro: 'Eksploro koleksionet sipas llojit të bizhuterisë.',
    collection: 'categories'
  }
}

// ============================================
// MAIN INFORMATION PAGE
// ============================================

export default function InformationPage() {
  const { language } = useLanguage()
  const { slug: routeSlug } = useParams()
  const { pathname } = useLocation()

  const slug = routeSlug || pathname.replace(/^\/|\/$/g, '')

  const page = slug === 'about'
    ? (aboutPages[language] || aboutPages.en)
    : pages[slug]

  if (!page) return null

  // NEW PREMIUM ABOUT PAGE
  if (slug === 'about') {
    return <AboutPage content={page} />
  }

  // OTHER INFORMATION PAGES
  return (
    <main className="page-container information-page">

      <header className="page-heading information-heading">
        <p className="eyebrow">
          <Gem size={13} />
          {page.eyebrow}
        </p>

        <h1>{page.title}</h1>

        <p>{page.intro}</p>
      </header>

      {page.collection ? (
        <Collection type={page.collection} />
      ) : (
        <section className="info-sections">

          {page.sections.map(([title, description], index) => (
            <article key={title}>
              <span className="about-section-index">
                {String(index + 1).padStart(2, '0')}
              </span>

              <h2>{title}</h2>

              <p>{description}</p>
            </article>
          ))}



        </section>
      )}

    </main>
  )
}

// ============================================
// PREMIUM ABOUT PAGE
// ============================================

function AboutPage({ content }) {
  return (
    <main className="bg-[#f8f6f1] text-[#25221e] overflow-hidden">

      {/* HERO SECTION */}

      <section className="relative min-h-[650px] lg:min-h-[760px] flex items-center">

        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=2200&q=90"
            alt="Luxury gold jewellery"
            className="w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#17130f]/85 via-[#17130f]/55 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 lg:px-12 py-24">

          <div className="max-w-2xl">

            <div className="flex items-center gap-3 mb-8">
              <span className="w-10 h-px bg-[#c7a66a]" />

              <span className="text-[#dfc28d] text-[10px] tracking-[0.35em] font-semibold uppercase">
                {content.eyebrow}
              </span>
            </div>

            <h1 className="font-serif text-6xl sm:text-7xl lg:text-8xl leading-[1.05] tracking-tight text-white">
              {content.title}
            </h1>

            <p className="mt-8 text-white/75 text-sm sm:text-base leading-8 max-w-lg">
              {content.intro}
            </p>

            <Link
              to="/shop"
              className="inline-flex items-center gap-5 mt-10 text-[10px] tracking-[0.25em] font-semibold text-white border-b border-[#c7a66a] pb-4 hover:text-[#dfc28d] transition-colors"
            >
              {content.ctaButton}
              <ArrowRight size={16} />
            </Link>

          </div>

        </div>

        <div className="absolute bottom-10 right-10 hidden lg:block text-white/60">
          <span className="text-[9px] tracking-[0.3em] uppercase">
            ROYAL JEWELRY
          </span>
        </div>

      </section>

      {/* STORY SECTION */}

      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-24 lg:py-36">

        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">

          <div className="relative">

            <div className="overflow-hidden aspect-[4/5] max-w-[520px]">
              <img
                src="https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1200&q=85"
                alt="Elegant jewellery details"
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000"
              />
            </div>

            <div className="absolute -bottom-8 -right-2 sm:-right-8 bg-[#c4a574] text-white p-7 sm:p-10 min-w-[170px] shadow-xl">

              <span className="font-serif text-5xl sm:text-6xl block">
                {content.experienceNumber}
              </span>

              <span className="block mt-3 text-[9px] tracking-[0.2em] leading-5 uppercase">
                {content.experience}
              </span>

            </div>

          </div>

          <div className="lg:py-12">

            <p className="text-[#b18d58] text-[10px] tracking-[0.35em] font-semibold uppercase mb-7">
              {content.storyLabel}
            </p>

            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.15]">
              {content.storyTitle}
            </h2>

            <div className="w-14 h-px bg-[#c4a574] my-9" />

            <p className="text-[#77716a] text-sm leading-8">
              {content.storyBody}
            </p>

            <div className="flex items-center gap-4 mt-10">
              <Gem
                size={25}
                strokeWidth={1}
                className="text-[#b18d58]"
              />

              <span className="font-serif italic text-xl text-[#8e795c]">
                Royal Jewelry
              </span>
            </div>

          </div>

        </div>

      </section>

      {/* BRAND VALUES */}

      <section className="bg-[#eee9df] py-24 lg:py-32">

        <div className="max-w-7xl mx-auto px-6 lg:px-12">

          <div className="text-center max-w-2xl mx-auto mb-16">

            <p className="text-[#b18d58] text-[10px] tracking-[0.35em] font-semibold uppercase mb-6">
              {content.valuesLabel}
            </p>

            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-tight">
              {content.valuesTitle}
            </h2>

            <div className="w-14 h-px bg-[#c4a574] mx-auto mt-8" />

          </div>

          <div className="grid md:grid-cols-3 gap-px bg-[#d9d0c2] border border-[#d9d0c2]">

            {content.sections.map(item => (
              <article
                key={item.number}
                className="bg-[#eee9df] px-8 py-12 lg:px-10 lg:py-16 group hover:bg-[#f8f6f1] transition-colors duration-500"
              >

                <span className="font-serif text-4xl text-[#c4a574]/70">
                  {item.number}
                </span>

                <div className="w-10 h-px bg-[#c4a574] my-8 group-hover:w-16 transition-all duration-500" />

                <h3 className="font-serif text-2xl sm:text-3xl mb-5">
                  {item.title}
                </h3>

                <p className="text-[#77716a] text-sm leading-8">
                  {item.description}
                </p>

              </article>
            ))}

          </div>

        </div>

      </section>

      {/* EDITORIAL QUOTE */}

      <section className="relative min-h-[480px] lg:min-h-[570px] flex items-center justify-center text-center">

        <img
          src="https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=2000&q=90"
          alt="Fine jewellery collection"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-[#17130f]/55" />

        <div className="relative z-10 max-w-3xl px-6 py-24">

          <Gem
            size={32}
            strokeWidth={1}
            className="text-[#d5b77e] mx-auto mb-9"
          />

          <p className="font-serif italic text-4xl sm:text-5xl lg:text-6xl text-white leading-tight">
            “{content.quote}”
          </p>

          <div className="w-12 h-px bg-[#d5b77e] mx-auto mt-10" />

          <p className="text-white/70 uppercase tracking-[0.35em] text-[9px] mt-7">
            ROYAL JEWELRY
          </p>

        </div>

      </section>

      {/* FINAL CTA */}

      <section className="bg-[#f8f6f1] py-24 lg:py-32">

        <div className="max-w-4xl mx-auto px-6 text-center">

          <Gem
            size={28}
            strokeWidth={1}
            className="text-[#b18d58] mx-auto mb-8"
          />

          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-tight">
            {content.ctaTitle}
          </h2>

          <p className="max-w-xl mx-auto mt-7 text-[#77716a] text-sm leading-8">
            {content.ctaText}
          </p>

          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-5 mt-10 px-9 py-5 bg-[#25221e] text-white text-[10px] font-semibold tracking-[0.25em] hover:bg-[#b18d58] transition-colors duration-300"
          >
            {content.ctaButton}
            <ArrowRight size={16} />
          </Link>

        </div>

      </section>

    </main>
  )
}

// ============================================
// PRODUCT COLLECTIONS
// ============================================

function Collection({ type }) {
  const [products, setProducts] = useState(null)
  const [failed, setFailed] = useState(false)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let active = true

    setProducts(null)
    setFailed(false)

    if (type === 'categories') {
      setProducts(catalogCategories.slice(1).map(name => ({ name })))

      return () => {
        active = false
      }
    }

    const query =
      type === 'new'
        ? '?newArrival=true'
        : type === 'best'
          ? '?bestSeller=true'
          : ''

    api(`/products${query}`)
      .then(response => {
        if (!active) return

        const items = Array.isArray(response?.products)
          ? response.products
          : []

        const filtered = type === 'offers'
          ? items.filter(item => {
              const original = Number(item.price)
              const discounted = Number(item.discountPrice)

              return (
                Number.isFinite(original) &&
                Number.isFinite(discounted) &&
                discounted > 0 &&
                discounted < original
              )
            })
          : items

        setProducts(filtered)
      })
      .catch(() => {
        if (active) setFailed(true)
      })

    return () => {
      active = false
    }
  }, [type, retryKey])

  const retry = () => {
    setFailed(false)
    setProducts(null)
    setRetryKey(value => value + 1)
  }

  return (
    <section className="collection-results" aria-live="polite">

      {failed ? (
        <div className="collection-state">

          <Search size={30} />

          <h2>Produktet nuk u ngarkuan</h2>

          <p>
            Kontrollo lidhjen me dyqanin dhe provo përsëri.
          </p>

          <button
            type="button"
            className="button-outline"
            onClick={retry}
          >
            <RefreshCw size={15} />
            Provo përsëri
          </button>

        </div>
      ) : products === null ? (
        <div className="collection-state" role="status">

          <RefreshCw size={25} className="spin-icon" />

          <p>Duke ngarkuar koleksionin...</p>

        </div>
      ) : products.length === 0 ? (
        <div className="collection-state">

          <Gem size={30} />

          <h2>Nuk ka produkte për momentin</h2>

          <p>
            Koleksioni do të përditësohet së shpejti.
          </p>

          <Link to="/shop" className="button-outline">
            Eksploro dyqanin
            <ArrowRight size={15} />
          </Link>

        </div>
      ) : type === 'categories' ? (
        <div className="category-grid">

          {products.map((item, index) => (
            <Link
              className="category-tile category-link"
              key={item.name}
              to={`/shop?category=${encodeURIComponent(item.name)}`}
            >

              <span className="category-number">
                0{index + 1}
              </span>

              <span className="category-name">
                {item.name}
              </span>

              <ArrowRight size={18} />

            </Link>
          ))}

        </div>
      ) : (
        <div className="product-grid">

          {products.map(item => {
            const image = item.images?.[0]?.url

            return (
              <Link
                className="product-card collection-card"
                key={item.id}
                to={`/product/${encodeURIComponent(item.sku || item.id)}`}
              >

                <div className="collection-card-image">

                  {image ? (
                    <img
                      src={image}
                      alt={item.name || 'Royal Jewelry'}
                      loading="lazy"
                    />
                  ) : (
                    <div className="collection-image-placeholder">
                      <Gem size={35} />
                    </div>
                  )}

                  {type === 'offers' && (
                    <span className="collection-sale-label">
                      OFFER
                    </span>
                  )}

                </div>

                <div className="collection-card-info">

                  <h2>{item.name}</h2>

                  <div className="collection-card-prices">

                    {type === 'offers' && item.discountPrice ? (
                      <>
                        <span className="collection-old-price">
                          {item.price} €
                        </span>

                        <span className="collection-current-price">
                          {item.discountPrice} €
                        </span>
                      </>
                    ) : (
                      <span className="collection-current-price">
                        {item.price} €
                      </span>
                    )}

                  </div>

                </div>

              </Link>
            )
          })}

        </div>
      )}

    </section>
  )
}
