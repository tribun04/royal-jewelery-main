
import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { orderSchema, parse } from '../lib/validation.js'
import { authenticate, optionalAuthenticate } from '../middleware/auth.js'
import rateLimit from 'express-rate-limit'
import { bankTransferDetails, createPayseraUrl, parsePayseraCallback, payseraEnabled } from '../lib/paysera.js'
import { escapeHtml, sendEmail } from '../lib/email.js'

const FREE_SHIPPING_THRESHOLD = 10000
const SHIPPING_PRICE = 400

export function orderRouter(prisma) {
  const router = Router()
  const createOrderLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false })
  const trackOrderLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false })
  router.get('/payment-options', (_req, res) => res.json({ cashOnDelivery: { enabled: true }, bankTransfer: bankTransferDetails(), card: { enabled: payseraEnabled() } }))
  router.get('/payment-status/:token', rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false }), async (req, res, next) => {
    try {
      const payment = await prisma.payment.findFirst({ where: { idempotencyKey: req.params.token, provider: 'paysera' }, select: { status: true, order: { select: { orderNumber: true } } } })
      if (!payment) return res.status(404).json({ error: 'Payment session not found.' })
      res.json({ paymentStatus: payment.status, orderNumber: payment.order.orderNumber })
    } catch (error) { next(error) }
  })
  router.get('/paysera/callback', async (req, res, next) => {
    try {
      const callback = parsePayseraCallback(req.query)
      if (!callback) return res.status(400).send('Invalid Paysera callback')
      if (callback.status !== '1') return res.type('text/plain').send('OK')
      const order = await prisma.order.findUnique({ where: { orderNumber: callback.orderid }, include: { payment: true } })
      if (!order || order.payment?.provider !== 'paysera') return res.status(404).send('Order not found')
      const expectedTest = process.env.PAYSERA_TEST_MODE === 'true' ? '1' : '0'
      if (callback.currency !== 'EUR' || String(callback.amount) !== String(order.total) || (callback.test || '0') !== expectedTest) return res.status(400).send('Payment details do not match order')
      if (order.payment.status === 'PAID') return res.type('text/plain').send('OK')
      if (order.status !== 'PENDING' || order.payment.status !== 'PENDING') return res.type('text/plain').send('OK')
      await prisma.$transaction(async tx => {
        const changed = await tx.payment.updateMany({ where: { orderId: order.id, provider: 'paysera', status: 'PENDING' }, data: { status: 'PAID', providerReference: callback.requestid || undefined } })
        if (changed.count) await tx.order.updateMany({ where: { id: order.id, status: 'PENDING', paymentStatus: 'PENDING' }, data: { status: 'CONFIRMED', paymentStatus: 'PAID' } })
      })
      return res.type('text/plain').send('OK')
    } catch (error) { next(error) }
  })
  router.get('/track/:orderNumber', trackOrderLimit, async (req, res, next) => {
    try {
      const phone = String(req.query.phone || '').trim()
      if (phone.length < 5) return res.status(400).json({ error: 'Enter the phone number used for this order' })
      const order = await prisma.order.findFirst({ where: { orderNumber: req.params.orderNumber, phone }, select: { orderNumber: true, status: true, paymentStatus: true, createdAt: true, city: true, shipment: { select: { courier: true, trackingNumber: true, status: true, locationLatitude: true, locationLongitude: true, locationLabel: true, locationUpdatedAt: true } } } })
      if (!order) return res.status(404).json({ error: 'Order not found for those details' })
      res.json({ order })
    } catch (error) { next(error) }
  })

  router.post('/', createOrderLimit, optionalAuthenticate, async (req, res, next) => {
    try {
      const data = parse(orderSchema, req.body)

      if (data.paymentMethod === 'paysera' && !payseraEnabled()) return res.status(503).json({ error: 'Card payments are not configured yet.' })
      const bankDetails = bankTransferDetails()
      if (data.paymentMethod === 'bank_transfer' && !bankDetails.enabled) return res.status(503).json({ error: 'Bank transfer details are not configured yet.' })

      // Merr identifikuesit e produkteve nga shporta.
      const ids = [
        ...new Set(
          data.items.map(item => String(item.productId).trim())
        )
      ]

      // Kërko produktet sipas ID, SKU ose SLUG.
      const products = await prisma.product.findMany({
        where: {
          active: true,
          OR: [
            { id: { in: ids } },
            { sku: { in: ids } },
            { slug: { in: ids } }
          ]
        },
        include: {
          variants: true,
          category: true
        }
      })

      // Krijo hartën e identifikuesve.
      const productsMap = new Map()

      for (const product of products) {
        productsMap.set(product.id, product)
        productsMap.set(product.sku, product)
        productsMap.set(product.slug, product)
      }

      let subtotal = 0

      const orderItems = data.items.map(item => {
        const identifier = String(item.productId).trim()
        const product = productsMap.get(identifier)

        if (!product) {
          const error = new Error(
            `Produkti me identifikuesin "${identifier}" nuk u gjet ose nuk është aktiv.`
          )
          error.status = 400
          throw error
        }

        let variant = null

        if (item.variantId) {
          variant = product.variants.find(
            v => v.id === String(item.variantId)
          )

          if (!variant) {
            const error = new Error(
              `Variacioni i zgjedhur për produktin "${product.name}" nuk u gjet.`
            )
            error.status = 400
            throw error
          }
        }

        const unitPrice =
          product.discountPrice ?? product.regularPrice

        if (item.configuration && !['necklaces', 'pendants'].includes(product.category.slug)) {
          const error = new Error('Customization is only available for necklace and pendant products.')
          error.status = 400
          throw error
        }

        subtotal += unitPrice * item.quantity

        return {
          productId: product.id,
          name: product.name,
          sku: variant?.sku || product.sku,
          unitPrice,
          quantity: item.quantity,
          variant: variant
            ? `${variant.name}: ${variant.value}`
            : null,
          variantId: variant?.id || null,
          configuration: item.configuration ? JSON.stringify(item.configuration) : null
        }
      })

      const shipping =
        subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : SHIPPING_PRICE

      const total = subtotal + shipping
      const orderNumber = `RJ-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 5).toUpperCase()}`
      const paymentReturnToken = data.paymentMethod === 'paysera' ? randomUUID() : null

      let customerId
      if (req.user?.role === 'CUSTOMER') {
        const customer = await prisma.customer.findUnique({ where: { id: req.user.sub }, select: { id: true, blockedAt: true } })
        if (!customer || customer.blockedAt) return res.status(401).json({ error: 'Customer session is no longer active' })
        customerId = customer.id
      }

      // Krijimi i porosisë dhe zbritja e stokut në një transaksion.
      const result = await prisma.$transaction(async tx => {
        // Kontrollo stokun para krijimit të porosisë.
        for (const item of orderItems) {
          const current = item.variantId
            ? await tx.productVariant.findUnique({
                where: { id: item.variantId }
              })
            : await tx.product.findUnique({
                where: { id: item.productId }
              })

          if (!current || current.stock < item.quantity) {
            const error = new Error(
              `Stoku nuk është i mjaftueshëm për produktin "${item.name}".`
            )
            error.status = 409
            throw error
          }
        }

        const order = await tx.order.create({
          data: {
            ...(customerId ? { customerId } : {}),
            orderNumber,

            customerName: data.name,
            email: data.email || null,
            phone: data.phone,
            city: data.city,
            address: data.address,
            note: data.note || null,

            subtotal,
            shipping,
            total,
            status: 'PENDING',
            paymentStatus: 'PENDING',

            items: {
              create: orderItems
            },

            payment: {
              create: {
                provider: data.paymentMethod,
                status: 'PENDING',
                amount: total,
                idempotencyKey: paymentReturnToken || randomUUID()
              }
            },

            shipment: {
              create: {
                method: 'standard'
              }
            }
          }
        })

        // Përditëso stokun dhe regjistro lëvizjen.
        for (const item of orderItems) {
          const inventory = item.variantId ? tx.productVariant : tx.product
          const updated = await inventory.updateMany({
            where: { id: item.variantId || item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } }
          })
          if (updated.count !== 1) {
            const error = new Error(`Insufficient stock for "${item.name}".`)
            error.status = 409
            throw error
          }

          await tx.inventoryMovement.create({
            data: {
              productId: item.productId,
              quantity: -item.quantity,
              reason: 'ORDER_RESERVED',
              orderId: order.id
            }
          })
        }

        return order
      })

      if (data.email) {
        const frontend = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',')[0].trim().replace(/\/$/, '')
        const trackingUrl = `${frontend}/tracking?order=${encodeURIComponent(result.orderNumber)}`
        const productList = orderItems.map(item => `<li style="margin:0 0 8px;color:#6f675c">${escapeHtml(item.name)} · kodi ${escapeHtml(item.sku)} · sasia ${item.quantity}</li>`).join('')
        try {
          await sendEmail({
            to: data.email,
            subject: `Faleminderit që na besuat – porosia ${result.orderNumber}`,
            html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:40px 24px;color:#29251f"><p style="letter-spacing:3px;color:#a9854d">ROYAL JEWELRY</p><h1 style="font-family:Georgia,serif;font-weight:400">Faleminderit që na besuat!</h1><p style="line-height:1.8;color:#6f675c">Përshëndetje ${escapeHtml(data.name)}, porosia juaj u pranua me sukses. Ju falënderojmë që zgjodhët Royal Jewelry.</p><p style="margin:28px 0 8px;color:#6f675c">Kodi i porosisë suaj</p><p style="font-size:20px;font-weight:bold;letter-spacing:2px;color:#a9854d">${escapeHtml(result.orderNumber)}</p><p style="margin:24px 0 8px;color:#6f675c">Produktet në porosi</p><ul style="padding-left:20px;line-height:1.7">${productList}</ul><p style="line-height:1.8;color:#6f675c">Përdoreni kodin e porosisë dhe numrin e telefonit që dhatë gjatë porosisë për të parë statusin e dërgesës.</p><p><a href="${escapeHtml(trackingUrl)}" style="display:inline-block;padding:14px 20px;background:#29251f;color:white;text-decoration:none">Gjurmo porosinë</a></p><p style="font-size:12px;color:#81796e">Me respekt,<br>Royal Jewelry</p></div>`
          })
        } catch (emailError) {
          console.error('Order confirmation email could not be sent:', emailError.message)
        }
      }

      return res.status(201).json({
        message: 'Porosia u krijua me sukses.',
        order: {
          id: result.id,
          orderNumber: result.orderNumber,
          status: result.status,
          paymentStatus: result.paymentStatus,
          subtotal,
          shipping,
          total
        },
        ...(data.paymentMethod === 'paysera' ? { paymentUrl: createPayseraUrl({ orderNumber, amount: total, returnToken: paymentReturnToken, customer: data }) } : {}),
        ...(data.paymentMethod === 'bank_transfer' ? { bankTransfer: bankDetails } : {})
      })
    } catch (error) {
      next(error)
    }
  })

  // Porositë e klientit të kyçur.
  router.get('/mine', authenticate, async (req, res, next) => {
    try {
      if (req.user.role !== 'CUSTOMER') {
        return res.status(403).json({
          error: 'Customer session required'
        })
      }

      const orders = await prisma.order.findMany({
        where: {
          customerId: req.user.sub
        },
        include: {
          items: true,
          shipment: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      return res.json({ orders })
    } catch (error) {
      next(error)
    }
  })

  return router
}
