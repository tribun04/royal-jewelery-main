import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { pool, query, transaction } from './src/db.js'
import { verifySocialIdentity } from './src/lib/social-auth.js'
import { emailConfiguration, emailConfigured, escapeHtml, sendEmail, unsubscribeUrl } from './src/lib/email.js'
import {
  adminPasswordSchema,
  blogPostSchema,
  blogPostUpdateSchema,
  categorySchema,
  contactSchema,
  forgotPasswordSchema,
  loginSchema,
  newsletterSchema,
  newsletterCampaignSchema,
  orderSchema,
  paymentConfirmationSchema,
  productCreateSchema,
  productUpdateSchema,
  registerSchema,
  resetPasswordSchema,
  socialAuthSchema,
  storeSettingsSchema,
  parse
} from './src/lib/validation.js'

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('Set a random JWT_SECRET of at least 32 characters in server/.env.')
if (process.env.NODE_ENV === 'production' && !process.env.FRONTEND_URL) throw new Error('FRONTEND_URL is required in production.')
const app = express()
const origins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map(value => {
  const url = new URL(value.trim())
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('FRONTEND_URL must contain only valid website origins.')
  }
  return url.origin
}).filter(Boolean)
const siteOrigin = origins[0]
app.disable('x-powered-by')
app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], baseUri: ["'self'"], objectSrc: ["'none'"], frameAncestors: ["'self'"], scriptSrc: ["'self'", 'https://accounts.google.com'], connectSrc: ["'self'", 'https://accounts.google.com', 'https://oauth2.googleapis.com'], frameSrc: ['https://accounts.google.com'], imgSrc: ["'self'", 'data:', 'https:'], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'], fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'] } } }))
app.use(cors({ origin: origins, credentials: true }))
app.use(express.json({ limit: '100kb' }))
function sendError(res, error) {
  if (res.headersSent) return
  const authError = ['JsonWebTokenError', 'TokenExpiredError', 'NotBeforeError'].includes(error.name)
  const conflictError = ['ER_DUP_ENTRY', 'ER_ROW_IS_REFERENCED_2', 'ER_NO_REFERENCED_ROW_2'].includes(error.code)
  const malformedJson = error instanceof SyntaxError && error.status === 400 && Object.hasOwn(error, 'body')
  const status = error.status || (authError ? 401 : conflictError ? 409 : malformedJson ? 400 : 500)
  if (status >= 500) {
    const route = res.req ? `${res.req.method} ${res.req.originalUrl}` : 'API request'
    const detail = process.env.NODE_ENV === 'production'
      ? error.code || error.name || 'Error'
      : [error.code || error.name || 'Error', error.sqlMessage || error.message].filter(Boolean).join(': ')
    console.error(`${route} failed: ${detail}`)
  }
  res.status(status).json({ error: status >= 500 ? 'Internal server error' : malformedJson ? 'Request body contains invalid JSON.' : error.message })
}
const id = () => randomUUID()
const sign = (user, role = 'CUSTOMER') => jwt.sign({ sub: user.id, role, ...(role === 'ADMIN' ? { ver: Number(user.tokenVersion || 0) } : {}) }, process.env.JWT_SECRET, { expiresIn: '8h', issuer: 'royal-jewelry' })
function userFrom(req, role) {
  const match = /^Bearer\s+(.+)$/i.exec(req.headers.authorization || '')
  const token = match?.[1]
  if (!token) throw Object.assign(new Error('Authentication required'), { status: 401 })
  const user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'royal-jewelry' })
  if (role && user.role !== role) throw Object.assign(new Error(`${role} session required`), { status: 403 })
  return user
}
async function productPayload(rows) {
  if (!rows.length) return rows
  const ids = rows.map(product => product.id)
  const placeholders = ids.map(() => '?').join(',')
  const [images, variants] = await Promise.all([
    query(`SELECT id,productId,url,alt,position FROM ProductImage WHERE productId IN (${placeholders}) ORDER BY position`, ids),
    query(`SELECT id,productId,name,value,sku,stock FROM ProductVariant WHERE productId IN (${placeholders})`, ids)
  ])
  const imagesByProduct = new Map()
  const variantsByProduct = new Map()
  for (const image of images) imagesByProduct.set(image.productId, [...(imagesByProduct.get(image.productId) || []), image])
  for (const variant of variants) variantsByProduct.set(variant.productId, [...(variantsByProduct.get(variant.productId) || []), variant])
  for (const p of rows) {
    p.images = imagesByProduct.get(p.id) || []
    p.variants = variantsByProduct.get(p.id) || []
    p.price = Number(p.discountPrice ?? p.regularPrice) / 100
    p.compareAt = p.discountPrice ? Number(p.regularPrice) / 100 : null
    p.image = p.images[0]?.url || ''
    p.categorySlug = p.categorySlug || ''
  }
  return rows
}
const productSelect = 'SELECT p.*,c.name AS category,c.slug AS categorySlug FROM Product p JOIN Category c ON c.id=p.categoryId'

app.get('/api/health', async (_req, res) => { try { await query('SELECT 1'); res.json({ status: 'ok', database: 'ok' }) } catch { res.status(503).json({ status: 'error', database: 'unavailable' }) } })
app.get('/api/products', async (req, res) => {
  try {
    const where = ['p.active=1'], args = []
    if (req.query.category) { where.push('c.slug=?'); args.push(String(req.query.category)) }
    if (req.query.search) { where.push('p.name LIKE ?'); args.push(`%${String(req.query.search).slice(0,100)}%`) }
    for (const flag of ['featured','newArrival','bestSeller']) if (req.query[flag] === 'true') where.push(`p.${flag}=1`)
    const rows = await query(`${productSelect} WHERE ${where.join(' AND ')} ORDER BY p.createdAt DESC LIMIT 100`, args)
    res.json({ products: await productPayload(rows) })
  } catch (error) { sendError(res, error) }
})
app.get('/api/products/:slug', async (req, res) => {
  try { const rows = await query(`${productSelect} WHERE p.active=1 AND (p.id=? OR p.slug=? OR p.sku=?) LIMIT 1`, [req.params.slug,req.params.slug,req.params.slug]); if (!rows.length) return res.status(404).json({ error: 'Product not found' }); res.json({ product: (await productPayload(rows))[0] }) } catch (error) { sendError(res,error) }
})
app.get('/api/categories', async (_req,res) => { try { res.json({ categories: await query('SELECT * FROM Category ORDER BY name') }) } catch (error) { sendError(res,error) } })
app.get('/api/settings/announcement', async (_req,res) => { try { const [row]=await query('SELECT value FROM StoreSetting WHERE `key`=?',['announcement']); res.json({ announcement: row ? JSON.parse(row.value) : null }) } catch (error) { sendError(res,error) } })
app.get('/api/blog', async (_req, res) => {
  try {
    const posts = await query('SELECT * FROM BlogPost WHERE published=1 ORDER BY COALESCE(publishedAt,createdAt) DESC LIMIT 200')
    res.json({ posts: posts.map(post => ({ ...post, published: Boolean(post.published) })) })
  } catch (error) { sendError(res, error) }
})

const authLimit = rateLimit({ windowMs: 900000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false })
const adminLoginLimit = rateLimit({ windowMs: 900000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false })
const publicWriteLimit = rateLimit({ windowMs: 900000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false })

app.post('/api/auth/register', authLimit, async (req, res) => {
  try {
    const data = parse(registerSchema, req.body)
    const [existing] = await query('SELECT id FROM Customer WHERE email=?', [data.email])
    if (existing) return res.status(409).json({ error: 'Email already registered' })
    const customer = { id: id(), email: data.email, name: data.name, phone: data.phone || null }
    await query('INSERT INTO Customer(id,email,passwordHash,name,phone) VALUES(?,?,?,?,?)', [customer.id, customer.email, await bcrypt.hash(data.password, 12), customer.name, customer.phone])
    res.status(201).json({ customer, token: sign(customer) })
  } catch (error) { sendError(res, error) }
})

app.post('/api/auth/login', authLimit, async (req, res) => {
  try {
    const data = parse(loginSchema, req.body)
    const [customer] = await query('SELECT * FROM Customer WHERE email=?', [data.email])
    if (!customer || customer.blockedAt || !await bcrypt.compare(data.password, customer.passwordHash)) {
      return res.status(401).json({ error: 'Email or password is incorrect' })
    }
    const { passwordHash, ...safeCustomer } = customer
    res.json({ customer: safeCustomer, token: sign(customer) })
  } catch (error) { sendError(res, error) }
})

app.post('/api/auth/social', authLimit, async (req, res) => {
  try {
    const data = parse(socialAuthSchema, req.body)
    const claims = await verifySocialIdentity(data.provider, data.idToken, data.nonce)
    const email = String(claims.email).toLowerCase()
    const subject = String(claims.sub)
    let [customer] = await query('SELECT c.* FROM OAuthIdentity o JOIN Customer c ON c.id=o.customerId WHERE o.provider=? AND o.subject=?', [data.provider, subject])
    if (!customer) {
      const [customerByEmail] = await query('SELECT * FROM Customer WHERE email=?', [email])
      customer = customerByEmail
      if (customer?.blockedAt) return res.status(403).json({ error: 'This account is blocked.' })
      if (!customer) {
        customer = { id: id(), email, name: String(claims.name || data.name || email.split('@')[0]).slice(0, 100) }
        await query('INSERT INTO Customer(id,email,passwordHash,name,verifiedAt) VALUES(?,?,?,?,UTC_TIMESTAMP())', [customer.id, email, await bcrypt.hash(randomUUID(), 12), customer.name])
      }
      await query('INSERT IGNORE INTO OAuthIdentity(id,customerId,provider,subject) VALUES(?,?,?,?)', [id(), customer.id, data.provider, subject])
    }
    if (customer.blockedAt) return res.status(403).json({ error: 'This account is blocked.' })
    const { passwordHash, ...safeCustomer } = customer
    res.json({ customer: safeCustomer, token: sign(customer) })
  } catch (error) { sendError(res, error) }
})
app.get('/api/auth/me',async(req,res)=>{try{const u=userFrom(req,'CUSTOMER'),[customer]=await query('SELECT id,email,name,phone,verifiedAt FROM Customer WHERE id=?',[u.sub]);if(!customer)return res.status(404).json({error:'Customer not found'});res.json({customer})}catch(e){sendError(res,e)}})

app.post('/api/auth/forgot-password', authLimit, async (req, res) => {
  try {
    const { email } = parse(forgotPasswordSchema, req.body)
    const developmentResetLink = process.env.NODE_ENV === 'development' && !emailConfigured()
    if (!emailConfigured() && !developmentResetLink) {
      return res.status(503).json({ message: 'Password reset email is not configured.' })
    }
    const [customer] = await query('SELECT id,name,email FROM Customer WHERE email=? AND blockedAt IS NULL', [email])
    if (!customer) {
      if (developmentResetLink) return res.status(404).json({ message: 'No customer account was found for this email.' })
      return res.json({ message: 'If an account exists with this email, you will receive reset instructions.' })
    }

    const token = randomBytes(32).toString('base64url')
    const tokenHash = createHash('sha256').update(token).digest('hex')
    await transaction(async connection => {
      await connection.execute('UPDATE PasswordResetToken SET usedAt=UTC_TIMESTAMP(3) WHERE customerId=? AND usedAt IS NULL', [customer.id])
      await connection.execute(
        'INSERT INTO PasswordResetToken(id,customerId,tokenHash,expiresAt) VALUES(?,?,?,DATE_ADD(UTC_TIMESTAMP(3), INTERVAL 1 HOUR))',
        [id(), customer.id, tokenHash]
      )
    })

    const resetUrl = `${siteOrigin}/reset-password?token=${encodeURIComponent(token)}`
    if (developmentResetLink) {
      return res.json({ message: 'A local password reset link is ready.', resetUrl })
    }
    try {
      const delivered = await sendEmail({
        to: customer.email,
        subject: 'Reset your Royal Jewelry password',
        html: `<p>Hello ${escapeHtml(customer.name)},</p><p>Use the link below to create a new password. It expires in one hour.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this message.</p>`
      })
      if (!delivered) throw Object.assign(new Error('Password reset email could not be sent.'), { status: 503 })
    } catch (error) {
      await query('UPDATE PasswordResetToken SET usedAt=UTC_TIMESTAMP(3) WHERE tokenHash=? AND usedAt IS NULL', [tokenHash])
      throw error
    }
    res.json({ message: 'If an account exists with this email, you will receive reset instructions.' })
  } catch (error) { sendError(res, error) }
})

app.post('/api/auth/reset-password', authLimit, async (req, res) => {
  try {
    const data = parse(resetPasswordSchema, req.body)
    const tokenHash = createHash('sha256').update(data.token).digest('hex')
    const passwordHash = await bcrypt.hash(data.password, 12)
    await transaction(async connection => {
      const [tokens] = await connection.execute(
        'SELECT id,customerId FROM PasswordResetToken WHERE tokenHash=? AND usedAt IS NULL AND expiresAt>UTC_TIMESTAMP(3) FOR UPDATE',
        [tokenHash]
      )
      const resetToken = tokens[0]
      if (!resetToken) throw Object.assign(new Error('This reset link is invalid or expired.'), { status: 400 })
      const [customers] = await connection.execute('SELECT id,blockedAt FROM Customer WHERE id=? FOR UPDATE', [resetToken.customerId])
      const customer = customers[0]
      if (!customer || customer.blockedAt) throw Object.assign(new Error('This account cannot reset its password.'), { status: 403 })
      await connection.execute('UPDATE Customer SET passwordHash=? WHERE id=?', [passwordHash, customer.id])
      await connection.execute('UPDATE PasswordResetToken SET usedAt=UTC_TIMESTAMP(3) WHERE customerId=? AND usedAt IS NULL', [customer.id])
    })
    res.json({ success: true })
  } catch (error) { sendError(res, error) }
})

app.post('/api/contact', publicWriteLimit, async (req, res) => {
  try {
    const data = parse(contactSchema, req.body)
    await query('INSERT INTO ContactMessage(id,name,email,message) VALUES(?,?,?,?)', [id(), data.name, data.email, data.message])
    res.status(202).json({ accepted: true })
  } catch (error) { sendError(res, error) }
})

app.post('/api/newsletter', publicWriteLimit, async (req, res) => {
  try {
    const { email } = parse(newsletterSchema, req.body)
    await query("INSERT INTO Notification(id,email,type,status) VALUES(?,?,'NEWSLETTER','subscribed') ON DUPLICATE KEY UPDATE status='subscribed'", [id(), email])
    res.status(202).json({ accepted: true, emailSent: false })
  } catch (error) { sendError(res, error) }
})
app.get('/api/newsletter/unsubscribe',async(req,res)=>{try{const c=jwt.verify(String(req.query.token||''),process.env.JWT_SECRET,{algorithms:['HS256'],issuer:'royal-jewelry'});if(c.purpose!=='newsletter-unsubscribe'||typeof c.email!=='string')return res.status(400).json({error:'Invalid unsubscribe link'});await query("UPDATE Notification SET status='unsubscribed' WHERE email=? AND type='NEWSLETTER' AND status='subscribed'",[c.email]);res.json({unsubscribed:true})}catch{res.status(400).json({error:'This unsubscribe link is invalid or expired.'})}})

app.get('/api/orders/payment-options',(_req,res)=>res.json({cashOnDelivery:{enabled:true},bankTransfer:{enabled:Boolean(process.env.BANK_IBAN),bankName:process.env.BANK_NAME||'',accountName:process.env.BANK_ACCOUNT_NAME||'',iban:process.env.BANK_IBAN||'',bic:process.env.BANK_BIC||''},card:{enabled:false}}))
app.post('/api/orders', rateLimit({ windowMs: 900000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false }), async (req, res) => {
  try {
    const data = parse(orderSchema, req.body)
    if (data.paymentMethod === 'paysera') return res.status(503).json({ error: 'Card payments are not enabled.' })
    if (data.paymentMethod === 'bank_transfer' && !process.env.BANK_IBAN) {
      return res.status(503).json({ error: 'Bank transfer details are not configured.' })
    }

    let customerId = null
    if (req.headers.authorization) {
      const user = userFrom(req, 'CUSTOMER')
      const [customer] = await query('SELECT id,blockedAt FROM Customer WHERE id=?', [user.sub])
      if (!customer || customer.blockedAt) return res.status(403).json({ error: 'This customer account cannot place orders.' })
      customerId = customer.id
    }

    const lookupIds = [...new Set(data.items.map(item => item.productId))]
    const placeholders = lookupIds.map(() => '?').join(',')
    const products = await query(
      `SELECT * FROM Product WHERE active=1 AND (id IN (${placeholders}) OR sku IN (${placeholders}) OR slug IN (${placeholders}))`,
      [...lookupIds, ...lookupIds, ...lookupIds]
    )
    const productsByKey = new Map()
    for (const product of products) {
      for (const key of [product.id, product.sku, product.slug]) productsByKey.set(String(key), product)
    }

    const items = []
    let subtotal = 0
    for (const line of data.items) {
      const product = productsByKey.get(line.productId)
      if (!product) throw Object.assign(new Error('Product unavailable'), { status: 400 })
      let variant = null
      if (line.variantId) {
        const [productVariant] = await query('SELECT * FROM ProductVariant WHERE id=? AND productId=?', [line.variantId, product.id])
        variant = productVariant
        if (!variant) throw Object.assign(new Error('Product variant unavailable'), { status: 400 })
      }
      const unitPrice = Number(product.discountPrice ?? product.regularPrice)
      if (!Number.isSafeInteger(unitPrice) || unitPrice < 0) throw Object.assign(new Error('Product price is invalid'), { status: 409 })
      subtotal += unitPrice * line.quantity
      if (!Number.isSafeInteger(subtotal)) throw Object.assign(new Error('Order total is too large'), { status: 400 })
      items.push({
        id: id(), productId: product.id, variantId: variant?.id || null,
        name: product.name, sku: variant?.sku || product.sku, unitPrice,
        quantity: line.quantity,
        variant: variant ? `${variant.name}: ${variant.value}` : null,
        configuration: line.configuration ? JSON.stringify(line.configuration) : null
      })
    }

    const shipping = subtotal >= 10000 ? 0 : 400
    const total = subtotal + shipping
    const orderId = id()
    const orderNumber = `RJ-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 5).toUpperCase()}`
    await transaction(async connection => {
      const stockItems = [...items].sort((a, b) => String(a.variantId || a.productId).localeCompare(String(b.variantId || b.productId)))
      for (const item of stockItems) {
        const stockTable = item.variantId ? 'ProductVariant' : 'Product'
        const stockId = item.variantId || item.productId
        const [stockRows] = await connection.execute(`SELECT stock FROM ${stockTable} WHERE id=? FOR UPDATE`, [stockId])
        if (!stockRows.length || stockRows[0].stock < item.quantity) {
          throw Object.assign(new Error(`Insufficient stock for ${item.name}`), { status: 409 })
        }
        await connection.execute(`UPDATE ${stockTable} SET stock=stock-? WHERE id=?`, [item.quantity, stockId])
      }

      await connection.execute(
        'INSERT INTO `Order`(id,orderNumber,customerId,customerName,email,phone,city,address,note,subtotal,shipping,total) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
        [orderId, orderNumber, customerId, data.name, data.email, data.phone, data.city, data.address, data.note || null, subtotal, shipping, total]
      )
      for (const item of items) {
        await connection.execute(
          'INSERT INTO OrderItem(id,orderId,productId,variantId,name,sku,unitPrice,quantity,variant,configuration) VALUES(?,?,?,?,?,?,?,?,?,?)',
          [item.id, orderId, item.productId, item.variantId, item.name, item.sku, item.unitPrice, item.quantity, item.variant, item.configuration]
        )
        await connection.execute(
          "INSERT INTO InventoryMovement(id,productId,quantity,reason,orderId) VALUES(?,?,?,'ORDER_RESERVED',?)",
          [id(), item.productId, -item.quantity, orderId]
        )
      }
      await connection.execute(
        "INSERT INTO Payment(id,orderId,provider,status,amount,idempotencyKey) VALUES(?,?,?,'PENDING',?,?)",
        [id(), orderId, data.paymentMethod, total, id()]
      )
      await connection.execute("INSERT INTO Shipment(id,orderId,method,updatedAt) VALUES(?,?,'standard',UTC_TIMESTAMP(3))", [id(), orderId])
    })

    res.status(201).json({ message: 'Order created.', order: { id: orderId, orderNumber, status: 'PENDING', paymentStatus: 'PENDING', subtotal, shipping, total } })
  } catch (error) { sendError(res, error) }
})
app.get('/api/orders/track/:orderNumber',async(req,res)=>{try{const phone=String(req.query.phone||'').trim();if(phone.length<5)return res.status(400).json({error:'Enter the phone number used for this order'});const [order]=await query('SELECT o.orderNumber,o.status,o.paymentStatus,o.createdAt,o.city,s.courier,s.trackingNumber,s.status AS shipmentStatus,s.locationLatitude,s.locationLongitude,s.locationLabel,s.locationUpdatedAt FROM `Order` o LEFT JOIN Shipment s ON s.orderId=o.id WHERE o.orderNumber=? AND o.phone=?',[req.params.orderNumber,phone]);if(!order)return res.status(404).json({error:'Order not found for those details'});order.shipment={courier:order.courier,trackingNumber:order.trackingNumber,status:order.shipmentStatus,locationLatitude:order.locationLatitude,locationLongitude:order.locationLongitude,locationLabel:order.locationLabel,locationUpdatedAt:order.locationUpdatedAt};res.json({order})}catch(e){sendError(res,e)}})
app.get('/api/orders/mine',async(req,res)=>{try{const u=userFrom(req,'CUSTOMER'),orders=await query('SELECT * FROM `Order` WHERE customerId=? ORDER BY createdAt DESC',[u.sub]);for(const o of orders)o.items=await query('SELECT * FROM OrderItem WHERE orderId=?',[o.id]);res.json({orders})}catch(e){sendError(res,e)}})

app.post('/api/admin/login', adminLoginLimit, async (req, res) => {
  try {
    const data = parse(loginSchema, req.body)
    const [admin] = await query('SELECT * FROM AdminUser WHERE email=?', [data.email])
    if (!admin || !await bcrypt.compare(data.password, admin.passwordHash)) {
      return res.status(401).json({ error: 'Invalid admin credentials' })
    }
    res.json({ token: sign(admin, 'ADMIN') })
  } catch (error) { sendError(res, error) }
})
app.use('/api/admin',async(req,res,next)=>{try{const u=userFrom(req,'ADMIN'),[a]=await query('SELECT id,tokenVersion FROM AdminUser WHERE id=?',[u.sub]);if(!a)return res.status(403).json({error:'Admin access required'});if(Number(u.ver)!==Number(a.tokenVersion))return res.status(401).json({error:'Admin session expired. Please sign in again.'});req.admin=u;next()}catch(e){sendError(res,e)}})
app.put('/api/admin/password', async (req, res) => {
  try {
    const data = parse(adminPasswordSchema, req.body)
    if (!/[a-z]/.test(data.newPassword) || !/[A-Z]/.test(data.newPassword) || !/\d/.test(data.newPassword)) {
      return res.status(400).json({ error: 'Use at least one lowercase letter, one uppercase letter, and one number.' })
    }
    const [admin] = await query('SELECT passwordHash,tokenVersion FROM AdminUser WHERE id=?', [req.admin.sub])
    if (!admin || !await bcrypt.compare(data.currentPassword, admin.passwordHash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' })
    }
    if (await bcrypt.compare(data.newPassword, admin.passwordHash)) {
      return res.status(400).json({ error: 'Choose a password different from the current password.' })
    }

    const passwordHash = await bcrypt.hash(data.newPassword, 12)
    const tokenVersion = Number(admin.tokenVersion) + 1
    await transaction(async connection => {
      const [locked] = await connection.execute('SELECT id FROM AdminUser WHERE id=? FOR UPDATE', [req.admin.sub])
      if (!locked.length) throw Object.assign(new Error('Admin account not found.'), { status: 404 })
      await connection.execute('UPDATE AdminUser SET passwordHash=?,tokenVersion=? WHERE id=?', [passwordHash, tokenVersion, req.admin.sub])
      await connection.execute('INSERT INTO AuditLog(id,adminId,action,entity,entityId) VALUES(?,?,?,?,?)', [id(), req.admin.sub, 'ADMIN_PASSWORD_CHANGED', 'AdminUser', req.admin.sub])
    })
    res.json({ token: sign({ id: req.admin.sub, tokenVersion }, 'ADMIN') })
  } catch (error) { sendError(res, error) }
})
app.get('/api/admin/overview', async (_req, res) => {
  try {
    const [[orders], [products], [paid], [revenue], [lowStock]] = await Promise.all([
      query('SELECT COUNT(*) AS n FROM `Order`'),
      query('SELECT COUNT(*) AS n FROM Product WHERE active=1'),
      query("SELECT COUNT(*) AS n FROM `Order` WHERE paymentStatus='PAID'"),
      query("SELECT COALESCE(SUM(total),0) AS n FROM `Order` WHERE paymentStatus='PAID'"),
      query('SELECT COUNT(*) AS n FROM Product WHERE active=1 AND stock<=minStock')
    ])
    res.json({ orders: orders.n, products: products.n, paid: paid.n, lowStock: lowStock.n, revenue: revenue.n })
  } catch (error) { sendError(res, error) }
})
app.get('/api/admin/reports', async (req, res) => {
  try {
    const { from, to } = req.query
    const isDate = value => {
      if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
      const parsedDate = new Date(`${value}T00:00:00.000Z`)
      return Number.isFinite(parsedDate.valueOf()) && parsedDate.toISOString().slice(0, 10) === value
    }
    if (!isDate(from) || !isDate(to) || from > to) return res.status(400).json({ error: 'Enter a valid date range.' })
    const daysApart = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000
    if (daysApart > 366) return res.status(400).json({ error: 'Report date range cannot exceed 367 days.' })
    const range = [from, to]
    const [[summary], days, bestSellers] = await Promise.all([
      query(
        "SELECT COUNT(*) AS orderCount,SUM(paymentStatus='PAID') AS paidOrderCount,COALESCE(SUM(IF(paymentStatus='PAID',total,0)),0) AS paidRevenue,SUM(status='PENDING') AS pendingOrderCount,SUM(status IN ('CANCELLED','REFUNDED')) AS cancelledOrderCount FROM `Order` WHERE createdAt>=? AND createdAt<DATE_ADD(?,INTERVAL 1 DAY)",
        range
      ),
      query(
        "SELECT DATE_FORMAT(createdAt,'%Y-%m-%d') AS date,COUNT(*) AS orders,COALESCE(SUM(IF(paymentStatus='PAID',total,0)),0) AS revenue FROM `Order` WHERE createdAt>=? AND createdAt<DATE_ADD(?,INTERVAL 1 DAY) GROUP BY DATE(createdAt) ORDER BY DATE(createdAt)",
        range
      ),
      query(
        "SELECT oi.name,SUM(oi.quantity) AS quantity,SUM(oi.quantity*oi.unitPrice) AS revenue FROM OrderItem oi JOIN `Order` o ON o.id=oi.orderId WHERE o.paymentStatus='PAID' AND o.createdAt>=? AND o.createdAt<DATE_ADD(?,INTERVAL 1 DAY) GROUP BY oi.productId,oi.name ORDER BY quantity DESC LIMIT 10",
        range
      )
    ])
    res.json({ ...(summary || {}), days, bestSellers })
  } catch (error) { sendError(res, error) }
})
app.get('/api/admin/products',async(_req,res)=>{try{res.json({products:await productPayload(await query(`${productSelect} ORDER BY p.createdAt DESC LIMIT 500`))})}catch(e){sendError(res,e)}})
app.get('/api/admin/orders', async (_req, res) => {
  try {
    const orders = await query('SELECT * FROM `Order` ORDER BY createdAt DESC LIMIT 200')
    if (!orders.length) return res.json({ orders: [] })
    const ids = orders.map(order => order.id)
    const placeholders = ids.map(() => '?').join(',')
    const [items, shipments, payments] = await Promise.all([
      query(`SELECT * FROM OrderItem WHERE orderId IN (${placeholders}) ORDER BY orderId`, ids),
      query(`SELECT * FROM Shipment WHERE orderId IN (${placeholders})`, ids),
      query(`SELECT * FROM Payment WHERE orderId IN (${placeholders})`, ids)
    ])
    const itemsByOrder = new Map()
    const shipmentByOrder = new Map(shipments.map(shipment => [shipment.orderId, shipment]))
    const paymentByOrder = new Map(payments.map(payment => [payment.orderId, payment]))
    for (const item of items) itemsByOrder.set(item.orderId, [...(itemsByOrder.get(item.orderId) || []), item])
    for (const order of orders) {
      order.items = itemsByOrder.get(order.id) || []
      order.shipment = shipmentByOrder.get(order.id) || null
      order.payment = paymentByOrder.get(order.id) || null
    }
    res.json({ orders })
  } catch (error) { sendError(res, error) }
})
app.get('/api/admin/customers',async(_req,res)=>{try{res.json({customers:await query('SELECT id,name,email,phone,createdAt,blockedAt FROM Customer ORDER BY createdAt DESC LIMIT 500')})}catch(e){sendError(res,e)}})
app.get('/api/admin/blog',async(_req,res)=>{try{res.json({posts:await query('SELECT * FROM BlogPost ORDER BY createdAt DESC LIMIT 200')})}catch(e){sendError(res,e)}})
app.post('/api/admin/blog', async (req, res) => {
  try {
    const post = parse(blogPostSchema, req.body)
    const postId = id()
    await transaction(async connection => {
      await connection.execute(
        'INSERT INTO BlogPost(id,title,slug,excerpt,content,imageUrl,published,publishedAt,updatedAt) VALUES(?,?,?,?,?,?,?,IF(?=1,UTC_TIMESTAMP(3),NULL),UTC_TIMESTAMP(3))',
        [postId, post.title, post.slug, post.excerpt, post.content, post.imageUrl || null, post.published, post.published]
      )
      await connection.execute('INSERT INTO AuditLog(id,adminId,action,entity,entityId) VALUES(?,?,?,?,?)', [id(), req.admin.sub, 'BLOG_POST_CREATED', 'BlogPost', postId])
    })
    const [created] = await query('SELECT * FROM BlogPost WHERE id=?', [postId])
    res.status(201).json({ post: created })
  } catch (error) { sendError(res, error) }
})

app.patch('/api/admin/blog/:id', async (req, res) => {
  try {
    const updates = parse(blogPostUpdateSchema, req.body)
    const [existing] = await query('SELECT * FROM BlogPost WHERE id=?', [req.params.id])
    if (!existing) return res.status(404).json({ error: 'Blog post not found.' })
    const post = parse(blogPostSchema, {
      ...existing,
      ...updates,
      imageUrl: Object.hasOwn(updates, 'imageUrl') ? updates.imageUrl : existing.imageUrl || '',
      published: Object.hasOwn(updates, 'published') ? updates.published : Boolean(existing.published)
    })
    await transaction(async connection => {
      const [locked] = await connection.execute('SELECT id FROM BlogPost WHERE id=? FOR UPDATE', [req.params.id])
      if (!locked.length) throw Object.assign(new Error('Blog post not found.'), { status: 404 })
      await connection.execute(
        'UPDATE BlogPost SET title=?,slug=?,excerpt=?,content=?,imageUrl=?,published=?,publishedAt=IF(?=1,COALESCE(publishedAt,UTC_TIMESTAMP(3)),NULL),updatedAt=UTC_TIMESTAMP(3) WHERE id=?',
        [post.title, post.slug, post.excerpt, post.content, post.imageUrl || null, post.published, post.published, req.params.id]
      )
      await connection.execute('INSERT INTO AuditLog(id,adminId,action,entity,entityId) VALUES(?,?,?,?,?)', [id(), req.admin.sub, 'BLOG_POST_UPDATED', 'BlogPost', req.params.id])
    })
    const [updated] = await query('SELECT * FROM BlogPost WHERE id=?', [req.params.id])
    res.json({ post: updated })
  } catch (error) { sendError(res, error) }
})

app.delete('/api/admin/blog/:id', async (req, res) => {
  try {
    await transaction(async connection => {
      const [posts] = await connection.execute('SELECT id FROM BlogPost WHERE id=? FOR UPDATE', [req.params.id])
      if (!posts.length) throw Object.assign(new Error('Blog post not found.'), { status: 404 })
      await connection.execute('INSERT INTO AuditLog(id,adminId,action,entity,entityId) VALUES(?,?,?,?,?)', [id(), req.admin.sub, 'BLOG_POST_DELETED', 'BlogPost', req.params.id])
      await connection.execute('DELETE FROM BlogPost WHERE id=?', [req.params.id])
    })
    res.json({ deleted: true })
  } catch (error) { sendError(res, error) }
})
app.get('/api/admin/store-settings',async(_req,res)=>{try{const rows=await query('SELECT `key`,value FROM StoreSetting'),settings=Object.fromEntries(rows.map(r=>[r.key,JSON.parse(r.value)]));res.json({settings})}catch(e){sendError(res,e)}})
app.get('/api/admin/announcement',async(_req,res)=>{try{const [r]=await query('SELECT value FROM StoreSetting WHERE `key`=?',['announcement']);res.json({announcement:r?JSON.parse(r.value):{}})}catch(e){sendError(res,e)}})
app.get('/api/admin/contact-messages',async(_req,res)=>{try{res.json({messages:await query('SELECT * FROM ContactMessage ORDER BY createdAt DESC LIMIT 200')})}catch(e){sendError(res,e)}})
app.get('/api/admin/audit-logs',async(_req,res)=>{try{res.json({logs:await query('SELECT l.*,a.email AS adminEmail FROM AuditLog l LEFT JOIN AdminUser a ON a.id=l.adminId ORDER BY l.createdAt DESC LIMIT 300')})}catch(e){sendError(res,e)}})
app.get('/api/admin/email-status', (_req, res) => res.json(emailConfiguration()))
app.post('/api/admin/email-test', async (req, res) => {
  try {
    if (!emailConfigured()) return res.status(503).json({ error: 'Email delivery is not configured.' })
    const [admin] = await query('SELECT email FROM AdminUser WHERE id=?', [req.admin.sub])
    if (!admin) return res.status(404).json({ error: 'Admin account not found.' })
    await sendEmail({ to: admin.email, subject: 'Royal Jewelry email test', html: '<p>Email delivery is configured correctly.</p>' })
    await query('INSERT INTO AuditLog(id,adminId,action,entity,entityId) VALUES(?,?,?,?,?)', [id(), req.admin.sub, 'EMAIL_TEST_SENT', 'AdminUser', req.admin.sub])
    res.json({ sent: true, to: admin.email })
  } catch (error) { sendError(res, error) }
})
app.get('/api/admin/newsletter', async (_req, res) => {
  try {
    const [subscribers] = await query("SELECT email,createdAt FROM Notification WHERE type='NEWSLETTER' AND status='subscribed' AND email IS NOT NULL ORDER BY createdAt DESC LIMIT 5000")
    res.json({ subscribers, configured: emailConfigured() })
  } catch (error) { sendError(res, error) }
})
app.post('/api/admin/newsletter/campaign', async (req, res) => {
  try {
    const campaign = parse(newsletterCampaignSchema, req.body)
    if (!emailConfigured()) return res.status(503).json({ error: 'Email delivery is not configured.' })
    const [subscribers] = await query("SELECT email FROM Notification WHERE type='NEWSLETTER' AND status='subscribed' AND email IS NOT NULL ORDER BY createdAt LIMIT 501")
    if (subscribers.length > 500) return res.status(413).json({ error: 'This campaign exceeds 500 subscribers. Send it through a newsletter provider with campaign batching.' })
    let next = 0, sent = 0, failed = 0
    const messageHtml = escapeHtml(campaign.message).replace(/\r?\n/g, '<br>')
    const workers = Array.from({ length: Math.min(5, subscribers.length) }, async () => {
      while (next < subscribers.length) {
        const subscriber = subscribers[next++]
        try {
          await sendEmail({
            to: subscriber.email,
            subject: campaign.subject,
            html: `<main><h1>${escapeHtml(campaign.subject)}</h1><p>${messageHtml}</p><p><a href="${escapeHtml(campaign.link)}">${escapeHtml(campaign.buttonLabel)}</a></p><hr><p><a href="${escapeHtml(unsubscribeUrl(subscriber.email))}">Unsubscribe</a></p></main>`
          })
          sent++
        } catch { failed++ }
      }
    })
    await Promise.all(workers)
    await query('INSERT INTO AuditLog(id,adminId,action,entity) VALUES(?,?,?,?)', [id(), req.admin.sub, `NEWSLETTER_CAMPAIGN_SENT:${sent}:FAILED:${failed}`, 'Newsletter'])
    res.json({ sent, failed })
  } catch (error) { sendError(res, error) }
})

app.put('/api/admin/store-settings', async (req, res) => {
  try {
    const settings = parse(storeSettingsSchema, req.body)
    await transaction(async connection => {
      for (const [key, value] of Object.entries(settings)) {
        await connection.execute(
          'INSERT INTO StoreSetting(`key`,value,updatedAt) VALUES(?,?,UTC_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE value=VALUES(value),updatedAt=UTC_TIMESTAMP(3)',
          [key, JSON.stringify(value)]
        )
      }
      await connection.execute('INSERT INTO AuditLog(id,adminId,action,entity) VALUES(?,?,?,?)', [id(), req.admin.sub, 'STORE_SETTINGS_UPDATED', 'StoreSetting'])
    })
    res.json({ settings })
  } catch (error) { sendError(res, error) }
})

app.put('/api/admin/announcement', async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ error: 'Announcement settings must be an object.' })
    }
    const value = JSON.stringify(req.body)
    if (Buffer.byteLength(value, 'utf8') > 5000) return res.status(413).json({ error: 'Announcement settings are too large.' })
    await transaction(async connection => {
      await connection.execute(
        'INSERT INTO StoreSetting(`key`,value,updatedAt) VALUES(?,?,UTC_TIMESTAMP(3)) ON DUPLICATE KEY UPDATE value=VALUES(value),updatedAt=UTC_TIMESTAMP(3)',
        ['announcement', value]
      )
      await connection.execute('INSERT INTO AuditLog(id,adminId,action,entity) VALUES(?,?,?,?)', [id(), req.admin.sub, 'ANNOUNCEMENT_UPDATED', 'StoreSetting'])
    })
    res.json({ announcement: req.body })
  } catch (error) { sendError(res, error) }
})
app.post('/api/admin/categories', async (req, res) => {
  try {
    const data = parse(categorySchema, req.body)
    const slug = data.slug || data.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    const category = { id: id(), name: data.name, slug }
    await query('INSERT INTO Category(id,name,slug) VALUES(?,?,?)', [category.id, category.name, category.slug])
    res.status(201).json({ category })
  } catch (error) { sendError(res, error) }
})
app.post('/api/admin/products', async (req, res) => {
  try {
    const data = parse(productCreateSchema, req.body)
    const productId = id()
    await transaction(async connection => {
      await connection.execute(
        'INSERT INTO Product(id,sku,slug,name,description,categoryId,material,purity,weightGrams,color,regularPrice,discountPrice,stock,minStock,featured,newArrival,bestSeller,active,updatedAt) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP(3))',
        [productId, data.sku, data.slug, data.name, data.description, data.categoryId, data.material || null, data.purity || null, data.weightGrams ?? null, data.color || null, data.regularPrice, data.discountPrice ?? null, data.stock, data.minStock ?? 1, Boolean(data.featured), Boolean(data.newArrival), Boolean(data.bestSeller), data.active !== false]
      )
      for (const [position, image] of (data.images || []).entries()) {
        await connection.execute('INSERT INTO ProductImage(id,productId,url,alt,position) VALUES(?,?,?,?,?)', [id(), productId, image.url, image.alt || data.name, position])
      }
      if (data.stock > 0) {
        await connection.execute("INSERT INTO InventoryMovement(id,productId,quantity,reason) VALUES(?,?,?,'INITIAL_STOCK')", [id(), productId, data.stock])
      }
      await connection.execute('INSERT INTO AuditLog(id,adminId,action,entity,entityId) VALUES(?,?,?,?,?)', [id(), req.admin.sub, 'PRODUCT_CREATED', 'Product', productId])
    })
    const [product] = await query(`${productSelect} WHERE p.id=?`, [productId])
    res.status(201).json({ product: (await productPayload(product ? [product] : []))[0] })
  } catch (error) { sendError(res, error) }
})

app.patch('/api/admin/products/:id', async (req, res) => {
  try {
    const data = parse(productUpdateSchema, req.body)
    const { images, ...fields } = data
    await transaction(async connection => {
      const [rows] = await connection.execute('SELECT regularPrice,discountPrice,stock FROM Product WHERE id=? FOR UPDATE', [req.params.id])
      const current = rows[0]
      if (!current) throw Object.assign(new Error('Product not found'), { status: 404 })
      const regularPrice = fields.regularPrice ?? current.regularPrice
      const discountPrice = Object.hasOwn(fields, 'discountPrice') ? fields.discountPrice : current.discountPrice
      if (discountPrice != null && discountPrice >= regularPrice) {
        throw Object.assign(new Error('Discount price must be lower than the regular price.'), { status: 400 })
      }

      const entries = Object.entries(fields)
      if (entries.length) {
        const assignments = entries.map(([key]) => `\`${key}\`=?`).join(',')
        await connection.execute(`UPDATE Product SET ${assignments},updatedAt=UTC_TIMESTAMP(3) WHERE id=?`, [...entries.map(([, value]) => value), req.params.id])
      } else {
        await connection.execute('UPDATE Product SET updatedAt=UTC_TIMESTAMP(3) WHERE id=?', [req.params.id])
      }
      if (Object.hasOwn(fields, 'stock')) {
        const difference = fields.stock - current.stock
        if (difference !== 0) {
          await connection.execute('INSERT INTO InventoryMovement(id,productId,quantity,reason) VALUES(?,?,?,?)', [id(), req.params.id, difference, 'PRODUCT_EDIT'])
        }
      }
      if (images !== undefined) {
        await connection.execute('DELETE FROM ProductImage WHERE productId=?', [req.params.id])
        for (const [position, image] of images.entries()) {
          await connection.execute('INSERT INTO ProductImage(id,productId,url,alt,position) VALUES(?,?,?,?,?)', [id(), req.params.id, image.url, image.alt || null, position])
        }
      }
      await connection.execute('INSERT INTO AuditLog(id,adminId,action,entity,entityId) VALUES(?,?,?,?,?)', [id(), req.admin.sub, 'PRODUCT_UPDATED', 'Product', req.params.id])
    })
    const [product] = await query(`${productSelect} WHERE p.id=?`, [req.params.id])
    res.json({ product: (await productPayload(product ? [product] : []))[0] })
  } catch (error) { sendError(res, error) }
})
app.delete('/api/admin/products/:id', async (req, res) => {
  try {
    await transaction(async connection => {
      const [products] = await connection.execute('SELECT id FROM Product WHERE id=? FOR UPDATE', [req.params.id])
      if (!products.length) throw Object.assign(new Error('Product not found.'), { status: 404 })
      await connection.execute('UPDATE Product SET active=0,updatedAt=UTC_TIMESTAMP(3) WHERE id=?', [req.params.id])
      await connection.execute('INSERT INTO AuditLog(id,adminId,action,entity,entityId) VALUES(?,?,?,?,?)', [id(), req.admin.sub, 'PRODUCT_ARCHIVED', 'Product', req.params.id])
    })
    res.json({ archived: true })
  } catch (error) { sendError(res, error) }
})
const orderTransitions = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED: []
}

app.patch('/api/admin/orders/:id', async (req, res) => {
  try {
    const body = req.body
    if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).json({ error: 'A valid order update is required.' })
    const validStatuses = ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED']
    if (body.status !== undefined && !validStatuses.includes(body.status)) {
      return res.status(400).json({ error: 'Invalid order status' })
    }
    if (body.returnReason !== undefined && (typeof body.returnReason !== 'string' || body.returnReason.trim().length > 140)) {
      return res.status(400).json({ error: 'Return reason must be 140 characters or fewer.' })
    }
    for (const field of ['trackingNumber', 'courier', 'locationLabel']) {
      if (body[field] !== undefined && (typeof body[field] !== 'string' || body[field].length > 191)) {
        return res.status(400).json({ error: `Invalid ${field}.` })
      }
    }
    if (body.locationLatitude !== undefined && (!Number.isFinite(body.locationLatitude) || body.locationLatitude < -90 || body.locationLatitude > 90)) {
      return res.status(400).json({ error: 'Invalid latitude.' })
    }
    if (body.locationLongitude !== undefined && (!Number.isFinite(body.locationLongitude) || body.locationLongitude < -180 || body.locationLongitude > 180)) {
      return res.status(400).json({ error: 'Invalid longitude.' })
    }

    const shipmentChanged = ['trackingNumber', 'courier', 'locationLatitude', 'locationLongitude', 'locationLabel'].some(field => body[field] !== undefined)
    if (body.status === undefined && !shipmentChanged) return res.status(400).json({ error: 'No order changes supplied.' })

    await transaction(async connection => {
      const [orders] = await connection.execute('SELECT id,status FROM `Order` WHERE id=? FOR UPDATE', [req.params.id])
      const current = orders[0]
      if (!current) throw Object.assign(new Error('Order not found'), { status: 404 })

      if (body.status && body.status !== current.status) {
        if (!orderTransitions[current.status]?.includes(body.status)) {
          throw Object.assign(new Error(`Order cannot move from ${current.status} to ${body.status}.`), { status: 409 })
        }
        await connection.execute(
          "UPDATE `Order` SET status=?,paymentStatus=IF(?='REFUNDED','REFUNDED',paymentStatus) WHERE id=?",
          [body.status, body.status, req.params.id]
        )

        if (body.status === 'CANCELLED' || body.status === 'REFUNDED') {
          const [items] = await connection.execute('SELECT productId,variantId,quantity FROM OrderItem WHERE orderId=?', [req.params.id])
          const reason = body.status === 'CANCELLED' ? 'ORDER_CANCELLED' : 'ORDER_REFUNDED'
          const restockItems = [...items].sort((a, b) => String(a.variantId || a.productId).localeCompare(String(b.variantId || b.productId)))
          for (const item of restockItems) {
            const stockTable = item.variantId ? 'ProductVariant' : 'Product'
            const stockId = item.variantId || item.productId
            await connection.execute(`UPDATE ${stockTable} SET stock=stock+? WHERE id=?`, [item.quantity, stockId])
            await connection.execute(
              'INSERT INTO InventoryMovement(id,productId,quantity,reason,orderId) VALUES(?,?,?,?,?)',
              [id(), item.productId, item.quantity, reason, req.params.id]
            )
          }
          if (body.status === 'REFUNDED') {
            await connection.execute("UPDATE Payment SET status='REFUNDED' WHERE orderId=?", [req.params.id])
          }
        }

        const action = body.returnReason?.trim()
          ? `ORDER_${body.status}: ${body.returnReason.trim()}`
          : `ORDER_${current.status}_TO_${body.status}`
        await connection.execute(
          'INSERT INTO AuditLog(id,adminId,action,entity,entityId) VALUES(?,?,?,?,?)',
          [id(), req.admin.sub, action.slice(0, 191), 'Order', req.params.id]
        )
      }

      if (shipmentChanged) {
        await connection.execute(
          'UPDATE Shipment SET trackingNumber=COALESCE(?,trackingNumber),courier=COALESCE(?,courier),locationLatitude=COALESCE(?,locationLatitude),locationLongitude=COALESCE(?,locationLongitude),locationLabel=COALESCE(?,locationLabel),locationUpdatedAt=UTC_TIMESTAMP(),updatedAt=UTC_TIMESTAMP(3),status=COALESCE(?,status) WHERE orderId=?',
          [body.trackingNumber ?? null, body.courier ?? null, body.locationLatitude ?? null, body.locationLongitude ?? null, body.locationLabel ?? null, body.status?.toLowerCase() ?? null, req.params.id]
        )
      }
    })

    const [order] = await query('SELECT * FROM `Order` WHERE id=?', [req.params.id])
    res.json({ order })
  } catch (error) { sendError(res, error) }
})

app.patch('/api/admin/orders/:id/payment', async (req, res) => {
  try {
    parse(paymentConfirmationSchema, req.body)
    const result = await transaction(async connection => {
      const [payments] = await connection.execute(
        'SELECT p.provider,p.status,o.status AS orderStatus FROM Payment p JOIN `Order` o ON o.id=p.orderId WHERE p.orderId=? FOR UPDATE',
        [req.params.id]
      )
      const payment = payments[0]
      if (!payment) throw Object.assign(new Error('Order payment not found.'), { status: 404 })
      if (payment.provider !== 'bank_transfer') throw Object.assign(new Error('Only bank transfers can be confirmed manually.'), { status: 409 })
      if (['CANCELLED', 'REFUNDED'].includes(payment.orderStatus)) {
        throw Object.assign(new Error('Payment cannot be confirmed for a cancelled or refunded order.'), { status: 409 })
      }
      if (payment.status !== 'PAID') {
        await connection.execute("UPDATE Payment SET status='PAID' WHERE orderId=?", [req.params.id])
        await connection.execute("UPDATE `Order` SET paymentStatus='PAID',status=IF(status='PENDING','CONFIRMED',status) WHERE id=?", [req.params.id])
        await connection.execute(
          'INSERT INTO AuditLog(id,adminId,action,entity,entityId) VALUES(?,?,?,?,?)',
          [id(), req.admin.sub, 'BANK_TRANSFER_CONFIRMED', 'Order', req.params.id]
        )
      }
      return { updated: true }
    })
    res.json(result)
  } catch (error) { sendError(res, error) }
})
app.get('/api/admin/inventory',async(_req,res)=>{try{res.json({products:await query('SELECT id,sku,name,stock,minStock,active FROM Product WHERE active=1 ORDER BY stock,name')})}catch(e){sendError(res,e)}})
app.patch('/api/admin/inventory/:id',async(req,res)=>{try{const stock=Number(req.body.stock);if(!Number.isInteger(stock)||stock<0)return res.status(400).json({error:'Stock must be a nonnegative integer'});await transaction(async c=>{const [r]=await c.execute('SELECT stock FROM Product WHERE id=? FOR UPDATE',[req.params.id]);if(!r.length)throw Object.assign(new Error('Product not found'),{status:404});const diff=stock-r[0].stock;await c.execute('UPDATE Product SET stock=?,updatedAt=UTC_TIMESTAMP(3) WHERE id=?',[stock,req.params.id]);await c.execute('INSERT INTO InventoryMovement(id,productId,quantity,reason) VALUES(?,?,?,?)',[id(),req.params.id,diff,String(req.body.reason||'MANUAL_ADJUSTMENT').slice(0,100)])});res.json({updated:true})}catch(e){sendError(res,e)}})
app.patch('/api/admin/contact-messages/:id/read',async(req,res)=>{try{await query("UPDATE ContactMessage SET status='read' WHERE id=?",[req.params.id]);res.json({updated:true})}catch(e){sendError(res,e)}})
app.get('/sitemap.xml',async(_req,res)=>{try{const [products,posts]=await Promise.all([query('SELECT sku,updatedAt FROM Product WHERE active=1'),query('SELECT slug,updatedAt FROM BlogPost WHERE published=1')]);const paths=['/','/shop','/categories','/new-arrivals','/best-sellers','/offers','/blog','/about','/contact','/faq','/shipping','/returns','/privacy','/terms'];const urls=[...paths.map(p=>`${siteOrigin}${p}`),...products.map(p=>`${siteOrigin}/product/${encodeURIComponent(p.sku)}`),...posts.map(p=>`${siteOrigin}/blog/${encodeURIComponent(p.slug)}`)];res.type('application/xml').send(`<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${u}</loc></url>`).join('')}</urlset>`)}catch(e){sendError(res,e)}})
app.get('/robots.txt',(_req,res)=>res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${siteOrigin}/sitemap.xml\n`))
const frontendDist = fileURLToPath(new URL('../dist/', import.meta.url))
app.use(express.static(frontendDist, { index: false }))
app.get('*', (req, res, next) => req.path.startsWith('/api/')
  ? res.status(404).json({ error: 'API route not found' })
  : res.sendFile(path.join(frontendDist, 'index.html'), error => error && next(error)))
app.use((err,_req,res,_next)=>{console.error(err);sendError(res,err)})
const port=Number(process.env.PORT||4000),server=app.listen(port,()=>console.log(`Royal Jewelry API listening on ${port}`));server.on('error',e=>{console.error(`Could not listen on port ${port}: ${e.message}`);process.exitCode=1})
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(async()=>{await pool.end();process.exit(0)}))
