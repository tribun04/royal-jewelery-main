
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  Gem,
  Search,
  BookOpen,
  Tag,
  User,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'

import { api } from '../lib/api'
import { useLanguage } from '../context/LanguageContext'

const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin
const SITE_NAME = 'Royal Jewelry'

const translations = {
  sq: {
    title: 'Blogu ynë',
    subtitle: 'Inspirim, këshilla dhe ide për stilin tuaj.',
    readMore: 'Lexo artikullin',
    back: 'Kthehu te blogu',
    latest: 'Artikujt e fundit',
    loading: 'Duke ngarkuar artikujt...',
    error: 'Artikujt nuk mund të ngarkoheshin.',
    retry: 'Provo përsëri',
    notFound: 'Artikulli nuk u gjet.',
    noArticles: 'Nuk ka artikuj të publikuar ende.',
    search: 'Kërko artikuj...',
    all: 'Të gjithë',
    minRead: 'min lexim',
    author: 'Autori',
    related: 'Artikuj të tjerë',
    home: 'Ballina',
    blog: 'Blog',
  },
  en: {
    title: 'Our Blog',
    subtitle: 'Inspiration, tips and ideas for your personal style.',
    readMore: 'Read article',
    back: 'Back to blog',
    latest: 'Latest articles',
    loading: 'Loading articles...',
    error: 'Articles could not be loaded.',
    retry: 'Try again',
    notFound: 'Article not found.',
    noArticles: 'No articles have been published yet.',
    search: 'Search articles...',
    all: 'All',
    minRead: 'min read',
    author: 'Author',
    related: 'More articles',
    home: 'Home',
    blog: 'Blog',
  },
  de: {
    title: 'Unser Blog',
    subtitle: 'Inspiration, Tipps und Ideen für Ihren persönlichen Stil.',
    readMore: 'Artikel lesen',
    back: 'Zurück zum Blog',
    latest: 'Neueste Artikel',
    loading: 'Artikel werden geladen...',
    error: 'Artikel konnten nicht geladen werden.',
    retry: 'Erneut versuchen',
    notFound: 'Artikel nicht gefunden.',
    noArticles: 'Noch keine Artikel veröffentlicht.',
    search: 'Artikel suchen...',
    all: 'Alle',
    minRead: 'Min. Lesezeit',
    author: 'Autor',
    related: 'Weitere Artikel',
    home: 'Startseite',
    blog: 'Blog',
  },
  fr: {
    title: 'Notre Blog',
    subtitle: 'Inspiration, conseils et idées pour votre style personnel.',
    readMore: 'Lire l’article',
    back: 'Retour au blog',
    latest: 'Derniers articles',
    loading: 'Chargement des articles...',
    error: 'Impossible de charger les articles.',
    retry: 'Réessayer',
    notFound: 'Article introuvable.',
    noArticles: 'Aucun article publié pour le moment.',
    search: 'Rechercher des articles...',
    all: 'Tous',
    minRead: 'min de lecture',
    author: 'Auteur',
    related: 'Autres articles',
    home: 'Accueil',
    blog: 'Blog',
  },
}

function normalizeLanguage(language) {
  const value = String(language || 'en').toLowerCase().slice(0, 2)
  return translations[value] ? value : 'en'
}

function getAbsoluteUrl(value) {
  if (!value) return ''

  try {
    return new URL(value, SITE_URL).href
  } catch {
    return ''
  }
}

function cleanText(value = '') {
  return String(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

function getDescription(post) {
  return cleanText(
    post?.metaDescription ||
    post?.excerpt ||
    post?.content ||
    ''
  ).slice(0, 320)
}

function getPostUrl(post) {
  return `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`
}

function getPostImage(post) {
  return getAbsoluteUrl(
    post?.ogImage ||
    post?.imageUrl ||
    post?.twitterImage ||
    ''
  )
}

function formatDate(date, language) {
  if (!date) return ''

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return ''

  const locales = {
    sq: 'sq-XK',
    en: 'en-GB',
    de: 'de-DE',
    fr: 'fr-FR',
  }

  return new Intl.DateTimeFormat(locales[language] || 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsedDate)
}

function getReadingTime(content = '') {
  const words = cleanText(content).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

function isPublished(post) {
  return post?.published === true || post?.published === 1 || post?.published === '1'
}

function ArticleSEO({ post, language }) {
  if (!post) return null

  const title = cleanText(post.seoTitle || post.title)
  const description = getDescription(post)
  const canonical = getAbsoluteUrl(
    post.canonicalUrl || getPostUrl(post)
  )
  const image = getPostImage(post)

  const robots = [
    post.robotsIndex === false ? 'noindex' : 'index',
    post.robotsFollow === false ? 'nofollow' : 'follow',
  ].join(', ')

  const publishedDate = post.publishedAt || post.createdAt
  const modifiedDate = post.updatedAt || publishedDate
  const author = cleanText(post.authorName || SITE_NAME)

  const keywords = [
    post.focusKeyword,
    post.secondaryKeywords,
    post.tags,
  ]
    .filter(Boolean)
    .join(', ')

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    url: canonical,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical,
    },
    datePublished: publishedDate
      ? new Date(publishedDate).toISOString()
      : undefined,
    dateModified: modifiedDate
      ? new Date(modifiedDate).toISOString()
      : undefined,
    author: {
      '@type': 'Person',
      name: author,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
    image: image || undefined,
    articleSection: post.category || undefined,
    keywords: keywords || undefined,
    inLanguage: language,
  }

  return (
    <Helmet>
      <title>{title} | {SITE_NAME}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robots} />
      <meta name="googlebot" content={robots} />

      {canonical && <link rel="canonical" href={canonical} />}

      <meta property="og:type" content="article" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={cleanText(post.ogTitle || title)} />
      <meta
        property="og:description"
        content={cleanText(post.ogDescription || description)}
      />
      <meta property="og:url" content={canonical} />
      <meta property="og:locale" content={language} />

      {image && <meta property="og:image" content={image} />}
      {image && (
        <meta
          property="og:image:alt"
          content={cleanText(post.imageAlt || post.title)}
        />
      )}

      {publishedDate && (
        <meta
          property="article:published_time"
          content={new Date(publishedDate).toISOString()}
        />
      )}

      {modifiedDate && (
        <meta
          property="article:modified_time"
          content={new Date(modifiedDate).toISOString()}
        />
      )}

      {post.category && (
        <meta property="article:section" content={post.category} />
      )}

      <meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:title" content={cleanText(post.twitterTitle || title)} />
      <meta
        name="twitter:description"
        content={cleanText(post.twitterDescription || description)}
      />

      {image && (
        <meta
          name="twitter:image"
          content={getAbsoluteUrl(post.twitterImage || image)}
        />
      )}

      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  )
}

function BlogPageSEO({ language }) {
  const t = translations[language]

  return (
    <Helmet>
      <title>{t.title} | {SITE_NAME}</title>
      <meta name="description" content={t.subtitle} />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={`${SITE_URL}/blog`} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={`${t.title} | ${SITE_NAME}`} />
      <meta property="og:description" content={t.subtitle} />
      <meta property="og:url" content={`${SITE_URL}/blog`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={`${t.title} | ${SITE_NAME}`} />
      <meta name="twitter:description" content={t.subtitle} />
    </Helmet>
  )
}

function ArticleCard({ post, language, t }) {
  const image = getPostImage(post)
  const date = formatDate(post.publishedAt || post.createdAt, language)

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#e9e0d3] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link
        to={`/blog/${encodeURIComponent(post.slug)}`}
        className="block"
        aria-label={`${t.readMore}: ${post.title}`}
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[#f5f0e8]">
          {image ? (
            <img
              src={image}
              alt={post.imageAlt || post.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[#b99b70]">
              <Gem size={48} strokeWidth={1} />
            </div>
          )}
        </div>
      </Link>

      <div className="p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-[#8b8174]">
          {post.category && (
            <span className="rounded-full bg-[#f5f0e8] px-3 py-1 text-[#94754b]">
              {post.category}
            </span>
          )}

          {date && (
            <span className="flex items-center gap-1">
              <CalendarDays size={13} />
              {date}
            </span>
          )}
        </div>

        <Link to={`/blog/${encodeURIComponent(post.slug)}`}>
          <h2 className="mb-3 text-xl font-medium leading-snug text-[#30291f] transition group-hover:text-[#a17d4d]">
            {post.title}
          </h2>
        </Link>

        <p className="mb-5 line-clamp-3 text-sm leading-7 text-[#777064]">
          {cleanText(post.excerpt)}
        </p>

        <Link
          to={`/blog/${encodeURIComponent(post.slug)}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#a17d4d] transition hover:gap-3"
        >
          {t.readMore}
          <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  )
}

export default function Blog() {
  const { slug } = useParams()
  const languageContext = useLanguage()

  const language = normalizeLanguage(
    languageContext?.language ||
    languageContext?.lang ||
    'en'
  )

  const t = translations[language]

  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [search, setSearch] = useState('')

  async function loadPosts() {
    setLoading(true)
    setError(false)

    try {
      const response = await api('/blog')

      const data = Array.isArray(response)
        ? response
        : Array.isArray(response?.posts)
          ? response.posts
          : Array.isArray(response?.data)
            ? response.data
            : []

      setPosts(data.filter(isPublished))
    } catch (err) {
      console.error('Blog loading error:', err)
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPosts()
  }, [])

  const publishedPosts = useMemo(
    () => posts.filter(isPublished),
    [posts]
  )

  const article = useMemo(
    () => publishedPosts.find(post => post.slug === slug),
    [publishedPosts, slug]
  )

  const categories = useMemo(() => {
    return [
      ...new Set(
        publishedPosts
          .map(post => post.category)
          .filter(Boolean)
      ),
    ]
  }, [publishedPosts])

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return publishedPosts

    return publishedPosts.filter(post => {
      const searchable = [
        post.title,
        post.excerpt,
        post.content,
        post.category,
        post.tags,
        post.focusKeyword,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return searchable.includes(query)
    })
  }, [publishedPosts, search])

  const relatedPosts = useMemo(() => {
    if (!article) return []

    return publishedPosts
      .filter(post => post.id !== article.id)
      .filter(post => {
        return !article.category || post.category === article.category
      })
      .slice(0, 3)
  }, [publishedPosts, article])

  if (loading) {
    return (
      <main className="min-h-[60vh] bg-[#faf8f4] px-5 py-24">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center text-center">
          <Gem className="mb-5 animate-pulse text-[#b99b70]" size={38} />
          <p className="text-sm text-[#83796d]">{t.loading}</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-[60vh] bg-[#faf8f4] px-5 py-24">
        <div className="mx-auto max-w-xl text-center">
          <AlertCircle className="mx-auto mb-4 text-red-500" size={36} />
          <h1 className="mb-3 text-2xl text-[#30291f]">{t.error}</h1>
          <button
            onClick={loadPosts}
            className="inline-flex items-center gap-2 rounded-full bg-[#a17d4d] px-6 py-3 text-sm text-white transition hover:bg-[#87653d]"
          >
            <RefreshCw size={15} />
            {t.retry}
          </button>
        </div>
      </main>
    )
  }

  if (slug) {
    if (!article) {
      return (
        <>
          <BlogPageSEO language={language} />

          <main className="min-h-[60vh] bg-[#faf8f4] px-5 py-24">
            <div className="mx-auto max-w-3xl text-center">
              <Gem className="mx-auto mb-5 text-[#b99b70]" size={42} />
              <h1 className="mb-6 text-3xl text-[#30291f]">
                {t.notFound}
              </h1>
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-[#a17d4d] hover:underline"
              >
                <ArrowLeft size={16} />
                {t.back}
              </Link>
            </div>
          </main>
        </>
      )
    }

    const image = getPostImage(article)
    const date = formatDate(
      article.publishedAt || article.createdAt,
      language
    )
    const readingTime = getReadingTime(article.content)

    return (
      <>
        <ArticleSEO post={article} language={language} />

        <main className="min-h-screen bg-[#faf8f4]">
          <div className="border-b border-[#eae2d7] bg-white">
            <div className="mx-auto max-w-7xl px-5 py-5">
              <div className="flex flex-wrap items-center gap-2 text-sm text-[#8b8174]">
                <Link to="/" className="hover:text-[#a17d4d]">
                  {t.home}
                </Link>
                <span>/</span>
                <Link to="/blog" className="hover:text-[#a17d4d]">
                  {t.blog}
                </Link>
                <span>/</span>
                <span className="max-w-[220px] truncate text-[#a17d4d]">
                  {article.title}
                </span>
              </div>
            </div>
          </div>

          <article className="mx-auto max-w-4xl px-5 pb-16 pt-12 sm:pt-16">
            <Link
              to="/blog"
              className="mb-8 inline-flex items-center gap-2 text-sm text-[#92764f] transition hover:gap-3"
            >
              <ArrowLeft size={16} />
              {t.back}
            </Link>

            <header className="mb-10 text-center">
              {article.category && (
                <span className="mb-5 inline-block rounded-full bg-[#eee5d8] px-4 py-2 text-xs font-medium uppercase tracking-wider text-[#92764f]">
                  {article.category}
                </span>
              )}

              <h1 className="mb-6 text-3xl font-medium leading-tight tracking-tight text-[#30291f] sm:text-4xl md:text-5xl">
                {article.title}
              </h1>

              {article.excerpt && (
                <p className="mx-auto max-w-2xl text-base leading-8 text-[#81786d] sm:text-lg">
                  {article.excerpt}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-center gap-5 text-xs text-[#8b8174]">
                {date && (
                  <span className="flex items-center gap-2">
                    <CalendarDays size={15} />
                    {date}
                  </span>
                )}

                <span className="flex items-center gap-2">
                  <Clock3 size={15} />
                  {readingTime} {t.minRead}
                </span>

                {article.authorName && (
                  <span className="flex items-center gap-2">
                    <User size={15} />
                    {article.authorName}
                  </span>
                )}
              </div>
            </header>

            {image && (
              <div className="mb-12 overflow-hidden rounded-2xl bg-[#eee5d8] shadow-sm">
                <img
                  src={image}
                  alt={article.imageAlt || article.title}
                  className="max-h-[560px] w-full object-cover"
                  fetchPriority="high"
                />
              </div>
            )}

            <div className="mx-auto max-w-3xl">
              <div className="space-y-6 text-base leading-8 text-[#514a40] sm:text-lg">
                {String(article.content || '')
                  .split(/\n\s*\n/)
                  .filter(Boolean)
                  .map((paragraph, index) => (
                    <p key={index} className="whitespace-pre-line">
                      {paragraph.trim()}
                    </p>
                  ))}
              </div>

              {article.tags && (
                <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-[#e8dfd3] pt-7">
                  <Tag size={16} className="text-[#a17d4d]" />

                  {String(article.tags)
                    .split(',')
                    .map(tag => tag.trim())
                    .filter(Boolean)
                    .map(tag => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#eee8df] px-3 py-1.5 text-xs text-[#786d5e]"
                      >
                        {tag}
                      </span>
                    ))}
                </div>
              )}
            </div>
          </article>

          {relatedPosts.length > 0 && (
            <section className="border-t border-[#e8dfd3] bg-white px-5 py-16">
              <div className="mx-auto max-w-7xl">
                <div className="mb-9 flex items-center gap-3">
                  <BookOpen className="text-[#a17d4d]" size={22} />
                  <h2 className="text-2xl font-medium text-[#30291f]">
                    {t.related}
                  </h2>
                </div>

                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedPosts.map(post => (
                    <ArticleCard
                      key={post.id}
                      post={post}
                      language={language}
                      t={t}
                    />
                  ))}
                </div>
              </div>
            </section>
          )}

          <div className="bg-[#eee8df] px-5 py-16 text-center">
            <Gem className="mx-auto mb-4 text-[#a17d4d]" size={30} />
            <h2 className="mb-3 text-2xl font-medium text-[#30291f]">
              Royal Jewelry
            </h2>
            <p className="mb-7 text-sm text-[#786d5e]">
              {t.subtitle}
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#a17d4d] px-7 py-3 text-sm text-white transition hover:bg-[#87653d]"
            >
              {t.home}
              <ArrowRight size={16} />
            </Link>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <BlogPageSEO language={language} />

      <main className="min-h-screen bg-[#faf8f4]">
        <section className="relative overflow-hidden border-b border-[#e8dfd3] bg-[#f1ebe2] px-5 py-20 text-center sm:py-28">
          <div className="relative mx-auto max-w-3xl">
            <Gem className="mx-auto mb-6 text-[#a17d4d]" size={38} strokeWidth={1} />

            <p className="mb-4 text-xs font-medium uppercase tracking-[0.3em] text-[#a17d4d]">
              Royal Jewelry
            </p>

            <h1 className="mb-5 text-4xl font-medium tracking-tight text-[#30291f] sm:text-5xl md:text-6xl">
              {t.title}
            </h1>

            <p className="mx-auto max-w-xl text-base leading-8 text-[#81786d] sm:text-lg">
              {t.subtitle}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-14 sm:py-20">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#a17d4d]">
                Royal Jewelry Journal
              </p>
              <h2 className="text-2xl font-medium text-[#30291f] sm:text-3xl">
                {t.latest}
              </h2>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9b907f]"
              />
              <input
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder={t.search}
                aria-label={t.search}
                className="w-full rounded-full border border-[#e3d9ca] bg-white py-3 pl-11 pr-5 text-sm text-[#30291f] outline-none transition placeholder:text-[#a69b8d] focus:border-[#b99b70]"
              />
            </div>
          </div>

          {categories.length > 0 && (
            <div className="mb-9 flex flex-wrap gap-2">
              <span className="rounded-full border border-[#d8c8b1] bg-[#eee8df] px-4 py-2 text-xs text-[#806747]">
                {t.all}
              </span>

              {categories.map(category => (
                <span
                  key={category}
                  className="rounded-full border border-[#e3d9ca] bg-white px-4 py-2 text-xs text-[#786d5e]"
                >
                  {category}
                </span>
              ))}
            </div>
          )}

          {filteredPosts.length === 0 ? (
            <div className="rounded-2xl border border-[#e8dfd3] bg-white px-5 py-20 text-center">
              <BookOpen
                className="mx-auto mb-5 text-[#b99b70]"
                size={38}
                strokeWidth={1}
              />
              <p className="text-[#81786d]">
                {search ? t.noArticles : t.noArticles}
              </p>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredPosts.map(post => (
                <ArticleCard
                  key={post.id}
                  post={post}
                  language={language}
                  t={t}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  )
}
