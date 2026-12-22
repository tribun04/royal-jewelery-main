import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { PrismaClient } from '../generated/prisma/index.js'
import { authRouter } from './routes/auth.js'
import { productRouter } from './routes/products.js'
import { orderRouter } from './routes/orders.js'
import { adminRouter } from './routes/admin.js'
import { miscRouter } from './routes/misc.js'
import { passwordResetRouter } from './routes/passwordReset.js'

const app = express()
const prisma = new PrismaClient()
const frontendOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map(origin => origin.trim()).filter(Boolean)
const siteOrigin = frontendOrigins[0]?.replace(/\/$/, '')
const jwtSecret = process.env.JWT_SECRET || ''
if (jwtSecret.length < 32 || /replace-with|change-me|placeholder/i.test(jwtSecret)) {
  throw new Error('JWT_SECRET must be a unique random secret of at least 32 characters.')
}
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.')
if (process.env.NODE_ENV === 'production') {
  const origins = (process.env.FRONTEND_URL || '').split(',').map(origin => origin.trim()).filter(Boolean)
  if (!origins.length || origins.some(origin => !origin.startsWith('https://'))) {
    throw new Error('In production, FRONTEND_URL must contain the HTTPS storefront origin(s).')
  }
  if (process.env.DATABASE_URL.startsWith('file:')) {
    throw new Error('SQLite is for local development. Configure PostgreSQL before production.')
  }
}
app.disable('x-powered-by')
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        formAction: ["'self'"],
        frameAncestors: ["'self'"],
        imgSrc: ["'self'", "data:"],
        objectSrc: ["'none'"],
        scriptSrc: ["'self'", "https://accounts.google.com"],
        scriptSrcAttr: ["'none'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        upgradeInsecureRequests: [],
        connectSrc: [
          "'self'",
          "https://accounts.google.com",
          "https://oauth2.googleapis.com",
        ],
        frameSrc: ["https://accounts.google.com"],
      },
    },
  })
)
app.use(cors({ origin: frontendOrigins, credentials: true }))
app.use(express.json({ limit: '100kb' }))
app.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const [products, posts] = await Promise.all([
      prisma.product.findMany({ where: { active: true }, select: { sku: true, updatedAt: true } }),
      prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } })
    ])
    const staticPaths = ['/', '/shop', '/categories', '/new-arrivals', '/best-sellers', '/offers', '/blog', '/about', '/contact', '/faq', '/shipping', '/returns', '/privacy', '/terms']
    const entries = [
      ...staticPaths.map(path => ({ url: `${siteOrigin}${path}` })),
      ...products.map(product => ({ url: `${siteOrigin}/product/${encodeURIComponent(product.sku)}`, updatedAt: product.updatedAt })),
      ...posts.map(post => ({ url: `${siteOrigin}/blog/${encodeURIComponent(post.slug)}`, updatedAt: post.updatedAt }))
    ]
    const xmlEscape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[character])
    const urls = entries.map(entry => `  <url><loc>${xmlEscape(entry.url)}</loc>${entry.updatedAt ? `<lastmod>${entry.updatedAt.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`).join('\n')
    res.set('Cache-Control', 'public, max-age=3600')
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`)
  } catch (error) { next(error) }
})
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /account\nDisallow: /cart\nDisallow: /checkout\nDisallow: /login\nDisallow: /register\nDisallow: /wishlist\nDisallow: /tracking\nSitemap: ${siteOrigin}/sitemap.xml\n`)
})
app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false
  }),
  authRouter(prisma),
  passwordResetRouter(prisma)
)
app.use('/api/products', productRouter(prisma))
app.use('/api/orders', orderRouter(prisma))
app.use('/api/admin/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }))
app.use('/api/admin', adminRouter(prisma))
app.use(['/api/contact', '/api/newsletter'], rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }))
app.use('/api', miscRouter(prisma))
const frontendDist = path.resolve(process.cwd(), '../dist')
app.use(express.static(frontendDist, { index: false, maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }))
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next()
  res.sendFile(path.join(frontendDist, 'index.html'), error => { if (error) next(error) })
})
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    res.json({ status: 'ok', database: 'ok' })
  } catch {
    res.status(503).json({ status: 'error', database: 'unavailable' })
  }
})
app.use((err, _req, res, _next) => {
  console.error(err)
  if (err.code === 'P2002') return res.status(409).json({ error: 'A record with those details already exists.' })
  if (err.code === 'P2025') return res.status(404).json({ error: 'The requested record was not found.' })
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Internal server error' })
})

const port = Number(process.env.PORT || 4000)
const server = app.listen(port, () => console.log(`Royal Jewelry API listening on ${port}`))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, async () => {
  server.close()
  await prisma.$disconnect()
  process.exit(0)
})
