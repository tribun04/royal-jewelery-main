import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { authenticate, requireAdmin, signSession } from '../middleware/auth.js'
import { parse } from '../lib/validation.js'
import { emailConfigured, emailConfiguration, escapeHtml, sendEmail, unsubscribeUrl } from '../lib/email.js'

const productSchema = z.object({ sku: z.string().min(1), slug: z.string().min(1), name: z.string().min(1), description: z.string(), categoryId: z.string(), regularPrice: z.number().int().positive(), discountPrice: z.number().int().positive().nullable().optional(), stock: z.number().int().nonnegative(), minStock: z.number().int().nonnegative().optional(), material: z.string().optional(), purity: z.string().optional(), color: z.string().optional(), weightGrams: z.number().positive().optional(), featured: z.boolean().optional(), newArrival: z.boolean().optional(), bestSeller: z.boolean().optional(), active: z.boolean().optional(), images: z.array(z.object({ url: z.string().url(), alt: z.string().optional() })).optional() })
const categorySchema = z.object({ name: z.string().trim().min(2).max(80), slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) })
const orderTransitions = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: ['REFUNDED'],
  CANCELLED: [],
  REFUNDED: []
}

export function adminRouter(prisma) {
  const router = Router()
  const announcementDefaults = {
    en: 'FREE SHIPPING ON ORDERS OVER €100 · TIMELESS ELEGANCE',
    de: 'KOSTENLOSER VERSAND AB 100 € · ZEITLOSE ELEGANZ',
    fr: 'LIVRAISON OFFERTE DÈS 100 € · ÉLÉGANCE INTEMPORELLE'
  }
  router.post('/login', async (req, res, next) => {
    try {
      const data = parse(z.object({ email: z.string().email(), password: z.string().min(1) }), req.body)
      const admin = await prisma.adminUser.findUnique({ where: { email: data.email.toLowerCase() } })
      if (!admin || !(await bcrypt.compare(data.password, admin.passwordHash))) return res.status(401).json({ error: 'Invalid admin credentials' })
      res.json({ token: signSession(admin, 'ADMIN') })
    } catch (error) { next(error) }
  })
  router.use(authenticate, requireAdmin(prisma))
  router.get('/email-status', (_req, res) => res.json(emailConfiguration()))
  router.post('/email-test', async (req, res, next) => {
    try {
      if (!emailConfigured()) return res.status(503).json({ error: 'Configure SMTP_HOST, SMTP_USER, SMTP_PASSWORD, EMAIL_FROM, FRONTEND_URL and JWT_SECRET first.' })
      const admin = await prisma.adminUser.findUnique({ where: { id: req.user.sub }, select: { id: true, email: true } })
      if (!admin) return res.status(404).json({ error: 'Admin account not found.' })
      await sendEmail({ to: admin.email, subject: 'Royal Jewelry · Email test', html: '<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:40px 24px;color:#29251f"><p style="letter-spacing:3px;color:#a9854d">ROYAL JEWELRY</p><h1 style="font-family:Georgia,serif;font-weight:400">Email test successful</h1><p>Your store email integration is working.</p></div>' })
      await prisma.auditLog.create({ data: { adminId: admin.id, action: 'EMAIL_INTEGRATION_TESTED', entity: 'Email', entityId: admin.email } })
      res.json({ sent: true, to: admin.email })
    } catch (error) { next(error) }
  })
  router.get('/announcement', async (_req, res, next) => {
    try {
      const setting = await prisma.storeSetting.findUnique({ where: { key: 'announcement' } })
      let announcement = announcementDefaults
      if (setting) {
        try { announcement = { ...announcementDefaults, ...JSON.parse(setting.value) } } catch {}
      }
      res.json({ announcement })
    } catch (error) { next(error) }
  })
  router.put('/announcement', async (req, res, next) => {
    try {
      const announcement = parse(z.object({
        en: z.string().trim().max(160),
        de: z.string().trim().max(160),
        fr: z.string().trim().max(160)
      }), req.body)
      await prisma.$transaction(async tx => {
        await tx.storeSetting.upsert({ where: { key: 'announcement' }, create: { key: 'announcement', value: JSON.stringify(announcement) }, update: { value: JSON.stringify(announcement) } })
        await tx.auditLog.create({ data: { adminId: req.user.sub, action: 'ANNOUNCEMENT_UPDATED', entity: 'StoreSetting', entityId: 'announcement' } })
      })
      res.json({ announcement })
    } catch (error) { next(error) }
  })
  router.get('/overview', async (_req, res, next) => {
    try {
      const [orders, products, lowStockProducts, paid, revenue] = await Promise.all([
        prisma.order.count(), prisma.product.count({ where: { active: true } }), prisma.product.findMany({ where: { active: true }, select: { stock: true, minStock: true } }), prisma.order.count({ where: { paymentStatus: 'PAID' } }), prisma.order.aggregate({ where: { paymentStatus: 'PAID' }, _sum: { total: true } })
      ])
      res.json({ orders, products, lowStock: lowStockProducts.filter(product => product.stock <= product.minStock).length, paid, revenue: revenue._sum.total || 0 })
    } catch (error) { next(error) }
  })
  router.get('/customers', async (_req, res, next) => {
    try {
      const [accounts, guestOrders] = await Promise.all([
        prisma.customer.findMany({ select: { id: true, name: true, email: true, phone: true, createdAt: true, blockedAt: true, _count: { select: { orders: true } }, orders: { select: { total: true, paymentStatus: true, createdAt: true }, orderBy: { createdAt: 'desc' } } }, orderBy: { createdAt: 'desc' }, take: 500 }),
        prisma.order.findMany({ where: { customerId: null, email: { not: null } }, select: { customerName: true, email: true, phone: true, total: true, paymentStatus: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 1000 })
      ])
      const registeredEmails = new Set(accounts.map(customer => customer.email.toLowerCase()))
      const guests = new Map()
      for (const order of guestOrders) {
        const email = order.email.toLowerCase()
        if (registeredEmails.has(email)) continue
        const entry = guests.get(email) || { id: `guest:${email}`, name: order.customerName, email, phone: order.phone, createdAt: order.createdAt, orders: [], guest: true }
        entry.orders.push(order)
        guests.set(email, entry)
      }
      const customers = [
        ...accounts.map(customer => ({ ...customer, orderCount: customer._count.orders, orderValue: customer.orders.reduce((sum, order) => sum + order.total, 0), orders: undefined, _count: undefined })),
        ...[...guests.values()].map(customer => ({ ...customer, orderCount: customer.orders.length, orderValue: customer.orders.reduce((sum, order) => sum + order.total, 0) }))
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      res.json({ customers })
    } catch (error) { next(error) }
  })
  router.get('/inventory', async (_req, res, next) => {
    try {
      const [products, movements] = await Promise.all([
        prisma.product.findMany({ where: { active: true }, include: { category: true }, orderBy: [{ stock: 'asc' }, { name: 'asc' }] }),
        prisma.inventoryMovement.findMany({ include: { product: { select: { name: true, sku: true } } }, orderBy: { createdAt: 'desc' }, take: 200 })
      ])
      res.json({ products, movements })
    } catch (error) { next(error) }
  })
  router.patch('/inventory/:productId', async (req, res, next) => {
    try {
      const data = parse(z.object({ stock: z.number().int().nonnegative(), reason: z.string().trim().min(3).max(200) }), req.body)
      const result = await prisma.$transaction(async tx => {
        const product = await tx.product.findUnique({ where: { id: req.params.productId } })
        if (!product) { const error = new Error('Product not found.'); error.status = 404; throw error }
        const difference = data.stock - product.stock
        const updated = await tx.product.update({ where: { id: product.id }, data: { stock: data.stock } })
        if (difference !== 0) await tx.inventoryMovement.create({ data: { productId: product.id, quantity: difference, reason: data.reason } })
        await tx.auditLog.create({ data: { adminId: req.user.sub, action: 'INVENTORY_ADJUSTED', entity: 'Product', entityId: product.id } })
        return updated
      })
      res.json({ product: result })
    } catch (error) { next(error) }
  })
  router.get('/reports', async (req, res, next) => {
    try {
      const today = new Date()
      const defaultFrom = new Date(today); defaultFrom.setDate(today.getDate() - 29)
      const from = req.query.from ? new Date(`${req.query.from}T00:00:00.000Z`) : new Date(Date.UTC(defaultFrom.getFullYear(), defaultFrom.getMonth(), defaultFrom.getDate()))
      const to = req.query.to ? new Date(`${req.query.to}T23:59:59.999Z`) : new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999))
      if (!Number.isFinite(from.getTime()) || !Number.isFinite(to.getTime()) || from > to || to - from > 366 * 24 * 60 * 60 * 1000) return res.status(400).json({ error: 'Choose a valid date range of no more than one year.' })
      const orders = await prisma.order.findMany({ where: { createdAt: { gte: from, lte: to } }, select: { total: true, paymentStatus: true, status: true, createdAt: true, items: { select: { name: true, quantity: true, unitPrice: true } } }, orderBy: { createdAt: 'asc' } })
      const days = new Map(), bestSellers = new Map()
      let paidRevenue = 0
      for (const order of orders) {
        const day = order.createdAt.toISOString().slice(0, 10)
        const entry = days.get(day) || { date: day, orders: 0, revenue: 0 }
        entry.orders++
        if (order.paymentStatus === 'PAID') { entry.revenue += order.total; paidRevenue += order.total }
        days.set(day, entry)
        if (order.paymentStatus === 'PAID') for (const item of order.items) {
          const seller = bestSellers.get(item.name) || { name: item.name, quantity: 0, revenue: 0 }
          seller.quantity += item.quantity; seller.revenue += item.unitPrice * item.quantity; bestSellers.set(item.name, seller)
        }
      }
      res.json({ from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10), orderCount: orders.length, paidRevenue, paidOrderCount: orders.filter(order => order.paymentStatus === 'PAID').length, pendingOrderCount: orders.filter(order => order.paymentStatus === 'PENDING').length, cancelledOrderCount: orders.filter(order => order.status === 'CANCELLED' || order.status === 'REFUNDED').length, days: [...days.values()], bestSellers: [...bestSellers.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 10) })
    } catch (error) { next(error) }
  })
  router.get('/store-settings', async (_req, res, next) => {
    try {
      const setting = await prisma.storeSetting.findUnique({ where: { key: 'businessProfile' } })
      const defaults = { businessName: 'Royal Jewelry', email: 'info@royaljewelry.com', phone: '', address: '', taxId: '', currency: 'EUR' }
      let settings = defaults
      if (setting) { try { settings = { ...defaults, ...JSON.parse(setting.value) } } catch {} }
      res.json({ settings })
    } catch (error) { next(error) }
  })
  router.put('/store-settings', async (req, res, next) => {
    try {
      const settings = parse(z.object({ businessName: z.string().trim().min(1).max(120), email: z.string().trim().email().max(180), phone: z.string().trim().max(40), address: z.string().trim().max(250), taxId: z.string().trim().max(80), currency: z.enum(['EUR', 'USD', 'GBP']) }), req.body)
      await prisma.$transaction(async tx => {
        await tx.storeSetting.upsert({ where: { key: 'businessProfile' }, create: { key: 'businessProfile', value: JSON.stringify(settings) }, update: { value: JSON.stringify(settings) } })
        await tx.auditLog.create({ data: { adminId: req.user.sub, action: 'BUSINESS_PROFILE_UPDATED', entity: 'StoreSetting', entityId: 'businessProfile' } })
      })
      res.json({ settings })
    } catch (error) { next(error) }
  })
  router.put('/password', async (req, res, next) => {
    try {
      const data = parse(z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(12).max(128).regex(/[a-z]/).regex(/[A-Z]/).regex(/[0-9]/) }), req.body)
      const admin = await prisma.adminUser.findUnique({ where: { id: req.user.sub } })
      if (!admin || !(await bcrypt.compare(data.currentPassword, admin.passwordHash))) return res.status(400).json({ error: 'Current password is incorrect.' })
      const passwordHash = await bcrypt.hash(data.newPassword, 12)
      await prisma.$transaction(async tx => {
        await tx.adminUser.update({ where: { id: admin.id }, data: { passwordHash } })
        await tx.auditLog.create({ data: { adminId: admin.id, action: 'ADMIN_PASSWORD_CHANGED', entity: 'AdminUser', entityId: admin.id } })
      })
      res.json({ changed: true })
    } catch (error) { next(error) }
  })
  router.get('/audit-logs', async (_req, res, next) => {
    try {
      const logs = await prisma.auditLog.findMany({ include: { admin: { select: { email: true } } }, orderBy: { createdAt: 'desc' }, take: 300 })
      res.json({ logs })
    } catch (error) { next(error) }
  })
  router.get('/orders', async (_req, res, next) => {
    try { res.json({ orders: await prisma.order.findMany({ include: { items: true, shipment: true, payment: true }, orderBy: { createdAt: 'desc' }, take: 200 }) }) } catch (error) { next(error) }
  })
  router.get('/contact-messages', async (_req, res, next) => {
    try {
      const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 200 })
      res.json({ messages })
    } catch (error) { next(error) }
  })
  router.patch('/contact-messages/:id/read', async (req, res, next) => {
    try {
      const message = await prisma.$transaction(async tx => {
        const updated = await tx.contactMessage.update({ where: { id: req.params.id }, data: { status: 'read' } })
        await tx.auditLog.create({ data: { adminId: req.user.sub, action: 'CONTACT_MESSAGE_READ', entity: 'ContactMessage', entityId: updated.id } })
        return updated
      })
      res.json({ message })
    } catch (error) { next(error) }
  })
  router.patch('/orders/:id/payment', async (req, res, next) => {
    try {
      const order = await prisma.order.findUnique({ where: { id: req.params.id }, include: { payment: true } })
      if (!order) return res.status(404).json({ error: 'Order not found.' })
      if (order.payment?.provider !== 'bank_transfer') return res.status(400).json({ error: 'Only bank transfer payments can be confirmed manually.' })
      if (['CANCELLED', 'REFUNDED'].includes(order.status)) return res.status(409).json({ error: 'A cancelled or refunded order cannot be marked paid.' })
      if (order.payment.status === 'PAID') return res.json({ paid: true })
      const paid = await prisma.$transaction(async tx => {
        const result = await tx.payment.updateMany({ where: { orderId: order.id, provider: 'bank_transfer', status: 'PENDING' }, data: { status: 'PAID' } })
        if (result.count) {
          await tx.order.updateMany({ where: { id: order.id, paymentStatus: 'PENDING' }, data: { paymentStatus: 'PAID', status: order.status === 'PENDING' ? 'CONFIRMED' : order.status } })
          await tx.auditLog.create({ data: { adminId: req.user.sub, action: 'BANK_TRANSFER_CONFIRMED', entity: 'Order', entityId: order.id } })
        }
        return result.count > 0
      })
      res.json({ paid })
    } catch (error) { next(error) }
  })
  router.get('/products', async (_req, res, next) => {
    try { res.json({ products: await prisma.product.findMany({ include: { category: true, images: true, variants: true }, orderBy: { createdAt: 'desc' } }) }) } catch (error) { next(error) }
  })
  router.post('/categories', async (req, res, next) => {
    try {
      const data = parse(categorySchema, req.body)
      const category = await prisma.$transaction(async tx => {
        const created = await tx.category.create({ data })
        await tx.auditLog.create({ data: { adminId: req.user.sub, action: 'CATEGORY_CREATED', entity: 'Category', entityId: created.id } })
        return created
      })
      res.status(201).json({ category })
    } catch (error) { next(error) }
  })
  router.get('/blog', async (_req, res, next) => {
    try { res.json({ posts: await prisma.blogPost.findMany({ orderBy: { createdAt: 'desc' } }) }) } catch (error) { next(error) }
  })
  router.get('/newsletter', async (_req, res, next) => {
    try {
      const records = await prisma.notification.findMany({ where: { type: 'NEWSLETTER', status: 'subscribed', email: { not: null } }, select: { email: true }, orderBy: { createdAt: 'desc' } })
      res.json({ subscribers: [...new Set(records.map(record => record.email))], configured: emailConfigured() })
    } catch (error) { next(error) }
  })
  router.post('/newsletter/campaign', async (req, res, next) => {
    try {
      const data = parse(z.object({ subject: z.string().trim().min(3).max(140), message: z.string().trim().min(10).max(4000), buttonLabel: z.string().trim().min(2).max(60), link: z.string().url().max(500).refine(value => ['http:', 'https:'].includes(new URL(value).protocol)) }), req.body)
      if (!emailConfigured()) return res.status(503).json({ error: 'Email is not configured. Add SMTP_HOST, SMTP_USER, SMTP_PASSWORD, EMAIL_FROM, FRONTEND_URL and JWT_SECRET, or configure Resend.' })
      const records = await prisma.notification.findMany({ where: { type: 'NEWSLETTER', status: 'subscribed', email: { not: null } }, select: { email: true }, orderBy: { createdAt: 'desc' } })
      const subscribers = [...new Set(records.map(record => record.email))]
      let sent = 0, failed = 0
      for (const email of subscribers) {
        try {
          const unsubscribe = unsubscribeUrl(email)
          await sendEmail({ to: email, subject: data.subject, html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:40px 24px;color:#29251f"><p style="letter-spacing:3px;color:#a9854d">ROYAL JEWELRY</p><h1 style="font-family:Georgia,serif;font-weight:400">${escapeHtml(data.subject)}</h1><p style="white-space:pre-line;line-height:1.8;color:#6f675c">${escapeHtml(data.message)}</p><p><a href="${escapeHtml(data.link)}" style="display:inline-block;padding:14px 20px;background:#29251f;color:white;text-decoration:none">${escapeHtml(data.buttonLabel)}</a></p><p style="font-size:12px;color:#81796e">Royal Jewelry · <a href="${escapeHtml(unsubscribe)}">Unsubscribe</a></p></div>` })
          sent++
        } catch { failed++ }
        if (sent + failed < subscribers.length) await new Promise(resolve => setTimeout(resolve, 550))
      }
      await prisma.auditLog.create({ data: { adminId: req.user.sub, action: 'NEWSLETTER_CAMPAIGN_SENT', entity: 'Newsletter', entityId: null } })
      res.json({ sent, failed, total: subscribers.length })
    } catch (error) { next(error) }
  })
  
  const blogSchema = z.object({ title: z.string().trim().min(1).max(180), slug: z.string().trim().min(1).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), excerpt: z.string().trim().min(1).max(500), content: z.string().trim().min(1).max(30000), imageUrl: z.union([z.string().url(), z.literal('')]).optional(), published: z.boolean().optional() })
  router.post('/blog', async (req, res, next) => {
    try {
      const data = parse(blogSchema, req.body)
      const post = await prisma.$transaction(async tx => {
        const created = await tx.blogPost.create({ data: { ...data, imageUrl: data.imageUrl || null } })
        await tx.auditLog.create({ data: { adminId: req.user.sub, action: 'BLOG_CREATED', entity: 'BlogPost', entityId: created.id } })
        return created
      })
      res.status(201).json({ post })
    } catch (error) { next(error) }
  })
  router.patch('/blog/:id', async (req, res, next) => {
    try {
      const data = parse(blogSchema.partial(), req.body)
      const post = await prisma.$transaction(async tx => {
        const updated = await tx.blogPost.update({ where: { id: req.params.id }, data: { ...data, ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl || null } : {}) } })
        await tx.auditLog.create({ data: { adminId: req.user.sub, action: 'BLOG_UPDATED', entity: 'BlogPost', entityId: updated.id } })
        return updated
      })
      res.json({ post })
    } catch (error) { next(error) }
  })
  router.delete('/blog/:id', async (req, res, next) => {
    try {
      await prisma.$transaction(async tx => {
        await tx.blogPost.delete({ where: { id: req.params.id } })
        await tx.auditLog.create({ data: { adminId: req.user.sub, action: 'BLOG_DELETED', entity: 'BlogPost', entityId: req.params.id } })
      })
      res.json({ deleted: true })
    } catch (error) { next(error) }
  })






  router.post('/products', async (req, res, next) => {
    try {
      const data = parse(productSchema, req.body)
      if (data.discountPrice != null && data.discountPrice >= data.regularPrice) return res.status(400).json({ error: 'Offer price must be lower than the regular price.' })
      const { images = [], ...product } = data
      const created = await prisma.$transaction(async tx => {
        const item = await tx.product.create({ data: { ...product, images: { create: images } } })
        await tx.inventoryMovement.create({ data: { productId: item.id, quantity: item.stock, reason: 'INITIAL_STOCK' } })
        await tx.auditLog.create({ data: { adminId: req.user.sub, action: 'PRODUCT_CREATED', entity: 'Product', entityId: item.id } })
        return item
      })
      res.status(201).json({ product: created })
    } catch (error) { next(error) }
  })
  router.patch('/products/:id', async (req, res, next) => {
    try {
      const data = parse(productSchema.partial(), req.body)
      if (data.discountPrice != null) {
        const current = await prisma.product.findUnique({ where: { id: req.params.id }, select: { regularPrice: true } })
        const regularPrice = data.regularPrice ?? current?.regularPrice
        if (regularPrice == null || data.discountPrice >= regularPrice) return res.status(400).json({ error: 'Offer price must be lower than the regular price.' })
      }
      const { images, ...fields } = data
      const updated = await prisma.$transaction(async tx => {
        const before = fields.stock !== undefined ? await tx.product.findUnique({ where: { id: req.params.id }, select: { stock: true } }) : null
        const product = await tx.product.update({ where: { id: req.params.id }, data: { ...fields, ...(images ? { images: { deleteMany: {}, create: images } } : {}) } })
        if (fields.stock !== undefined) await tx.inventoryMovement.create({ data: { productId: product.id, quantity: fields.stock - (before?.stock || 0), reason: 'ADMIN_STOCK_UPDATE' } })
        await tx.auditLog.create({ data: { adminId: req.user.sub, action: 'PRODUCT_UPDATED', entity: 'Product', entityId: product.id } })
        return product
      })
      res.json({ product: updated })
    } catch (error) { next(error) }
  })
  router.delete('/products/:id', async (req, res, next) => {
    try {
      const product = await prisma.product.update({ where: { id: req.params.id }, data: { active: false } })
      await prisma.auditLog.create({ data: { adminId: req.user.sub, action: 'PRODUCT_ARCHIVED', entity: 'Product', entityId: product.id } })
      res.json({ archived: true })
    } catch (error) { next(error) }
  })
  router.patch('/orders/:id', async (req, res, next) => {
    try {
      const data = parse(z.object({ status: z.enum(['CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED','REFUNDED']), trackingNumber: z.string().max(100).optional(), courier: z.string().max(100).optional(), returnReason: z.string().trim().max(200).optional(), locationLabel: z.string().trim().max(120).optional(), latitude: z.number().min(-90).max(90).optional(), longitude: z.number().min(-180).max(180).optional() }), req.body)
      if ((data.latitude === undefined) !== (data.longitude === undefined)) return res.status(400).json({ error: 'Latitude and longitude must be provided together.' })
      const order = await prisma.$transaction(async tx => {
        const existing = await tx.order.findUnique({ where: { id: req.params.id }, include: { items: true } })
        if (!existing) { const error = new Error('Order not found'); error.status = 404; throw error }
        if (data.status !== existing.status && !orderTransitions[existing.status]?.includes(data.status)) {
          const error = new Error(`Order cannot move from ${existing.status} to ${data.status}.`)
          error.status = 409
          throw error
        }
        if ((data.status === 'CANCELLED' || data.status === 'REFUNDED') && existing.status !== 'CANCELLED' && existing.status !== 'REFUNDED') {
          for (const item of existing.items) {
            if (item.variantId) await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } })
            else await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } })
            await tx.inventoryMovement.create({ data: { productId: item.productId, quantity: item.quantity, reason: data.status, orderId: existing.id } })
          }
        }
        const paymentStatus = data.status === 'DELIVERED' ? 'PAID' : data.status === 'REFUNDED' ? 'REFUNDED' : existing.paymentStatus
        const updated = await tx.order.update({ where: { id: existing.id }, data: { status: data.status, paymentStatus } })
        if (data.status === 'DELIVERED' || data.status === 'REFUNDED') {
          await tx.payment.updateMany({ where: { orderId: existing.id }, data: { status: paymentStatus } })
        }
        await tx.shipment.upsert({
          where: { orderId: existing.id },
          create: { orderId: existing.id, method: 'standard', trackingNumber: data.trackingNumber, courier: data.courier, locationLabel: data.locationLabel, locationLatitude: data.latitude, locationLongitude: data.longitude, locationUpdatedAt: data.latitude !== undefined ? new Date() : undefined, status: data.status.toLowerCase() },
          update: { ...(data.trackingNumber !== undefined ? { trackingNumber: data.trackingNumber } : {}), ...(data.courier !== undefined ? { courier: data.courier } : {}), ...(data.locationLabel !== undefined ? { locationLabel: data.locationLabel } : {}), ...(data.latitude !== undefined ? { locationLatitude: data.latitude, locationLongitude: data.longitude, locationUpdatedAt: new Date() } : {}), status: data.status.toLowerCase() }
        })
        const action = data.status === 'REFUNDED' && data.returnReason ? `ORDER_REFUNDED: ${data.returnReason}` : `ORDER_${data.status}`
        await tx.auditLog.create({ data: { adminId: req.user.sub, action, entity: 'Order', entityId: existing.id } })
        return updated
      })
      res.json({ order })
    } catch (error) { next(error) }
  })
  return router
}
