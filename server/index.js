import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { PrismaClient } from './generated/prisma/index.js'
import { authRouter } from './src/routes/auth.js'
import { productRouter } from './src/routes/products.js'
import { orderRouter } from './src/routes/orders.js'
import { adminRouter } from './src/routes/admin.js'
import { miscRouter } from './src/routes/misc.js'
import { passwordResetRouter } from './src/routes/passwordReset.js'

const app = express()
const prisma = new PrismaClient()
const frontendOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map(value => value.trim()).filter(Boolean)
const siteOrigin = frontendOrigins[0]?.replace(/\/$/, '')
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.')
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters.')
app.disable('x-powered-by')
app.use(helmet())
app.use(cors({ origin: frontendOrigins, credentials: true }))
app.use(express.json({ limit: '100kb' }))
app.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const [products, posts] = await Promise.all([
      prisma.product.findMany({ where: { active: true }, select: { sku: true, updatedAt: true } }),
      prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } })
    ])
    const paths = ['/', '/shop', '/categories', '/new-arrivals', '/best-sellers', '/offers', '/blog', '/about', '/contact', '/faq', '/shipping', '/returns', '/privacy', '/terms']
    const entries = [...paths.map(path => ({ url: `${siteOrigin}${path}` })), ...products.map(p => ({ url: `${siteOrigin}/product/${encodeURIComponent(p.sku)}`, updatedAt: p.updatedAt })), ...posts.map(p => ({ url: `${siteOrigin}/blog/${encodeURIComponent(p.slug)}`, updatedAt: p.updatedAt }))]
    const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c])
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.map(e => `<url><loc>${esc(e.url)}</loc>${e.updatedAt ? `<lastmod>${e.updatedAt.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`).join('')}</urlset>`)
  } catch (error) { next(error) }
})
app.get('/robots.txt', (_req, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${siteOrigin}/sitemap.xml\n`))
app.use('/api/auth', rateLimit({ windowMs: 900000, limit: 30 }), authRouter(prisma), passwordResetRouter(prisma))
app.use('/api/products', productRouter(prisma))
app.use('/api/orders', orderRouter(prisma))
app.use('/api/admin/login', rateLimit({ windowMs: 900000, limit: 10 }))
app.use('/api/admin', adminRouter(prisma))
app.use(['/api/contact', '/api/newsletter'], rateLimit({ windowMs: 3600000, limit: 10 }))
app.use('/api', miscRouter(prisma))
const frontendDist = path.resolve(process.cwd(), '../dist')
app.use(express.static(frontendDist, { index: false }))
app.get('*', (req, res, next) => req.path.startsWith('/api/') ? next() : res.sendFile(path.join(frontendDist, 'index.html'), error => { if (error) next(error) }))
app.get('/api/health', async (_req, res) => {
  try { await prisma.$queryRaw`SELECT 1`; res.json({ status: 'ok', database: 'ok' }) }
  catch { res.status(503).json({ status: 'error', database: 'unavailable' }) }
})
app.use((err, _req, res, _next) => {
  console.error(err)
  if (err.code === 'P2002') return res.status(409).json({ error: 'A record with those details already exists.' })
  if (err.code === 'P2025') return res.status(404).json({ error: 'The requested record was not found.' })
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Internal server error' })
})
const server = app.listen(Number(process.env.PORT || 4000), () => console.log(`Royal Jewelry API listening on ${process.env.PORT || 4000}`))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(async () => { await prisma.$disconnect(); process.exit(0) }))
