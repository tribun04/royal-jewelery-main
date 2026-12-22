import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { loginSchema, parse, registerSchema } from '../lib/validation.js'
import { authenticate, signSession } from '../middleware/auth.js'
import { randomBytes } from 'node:crypto'
import { verifySocialIdentity } from '../lib/social-auth.js'

export function authRouter(prisma) {
  const router = Router()
  router.post('/register', async (req, res, next) => {
    try {
      const data = parse(registerSchema, req.body)
      const email = data.email.toLowerCase()
      if (await prisma.customer.findUnique({ where: { email } })) return res.status(409).json({ error: 'Email already registered' })
      const { password, ...profile } = data
      const customer = await prisma.customer.create({ data: { ...profile, email, passwordHash: await bcrypt.hash(password, 12) }, select: { id: true, email: true, name: true, phone: true } })
      res.status(201).json({ customer, token: signSession(customer) })
    } catch (error) { next(error) }
  })
  router.post('/login', async (req, res, next) => {
    try {
      const data = parse(loginSchema, req.body)
      const customer = await prisma.customer.findUnique({ where: { email: data.email.toLowerCase() } })
      if (!customer || customer.blockedAt || !(await bcrypt.compare(data.password, customer.passwordHash))) return res.status(401).json({ error: 'Email or password is incorrect' })
      const { passwordHash, ...safeCustomer } = customer
      res.json({ customer: safeCustomer, token: signSession(customer) })
    } catch (error) { next(error) }
  })
  router.post('/social', async (req, res, next) => {
    try {
      const data = parse(z.object({ provider: z.enum(['google', 'apple']), idToken: z.string().min(20).max(12000), nonce: z.string().min(20).max(200), name: z.string().trim().min(2).max(100).optional() }), req.body)
      const claims = await verifySocialIdentity(data.provider, data.idToken, data.nonce)
      const email = String(claims.email).trim().toLowerCase()
      const identity = await prisma.oAuthIdentity.findUnique({ where: { provider_subject: { provider: data.provider, subject: claims.sub } }, include: { customer: true } })
      let customer = identity?.customer
      if (!customer) {
        customer = await prisma.customer.findUnique({ where: { email } })
        if (customer?.blockedAt) return res.status(403).json({ error: 'This account is blocked.' })
        const name = String(claims.name || data.name || email.split('@')[0]).trim().slice(0, 100) || email.split('@')[0]
        if (customer) await prisma.oAuthIdentity.create({ data: { provider: data.provider, subject: claims.sub, customerId: customer.id } })
        else customer = await prisma.customer.create({ data: { email, name, passwordHash: await bcrypt.hash(randomBytes(48).toString('base64url'), 12), verifiedAt: new Date(), oauthIdentities: { create: { provider: data.provider, subject: claims.sub } } } })
      }
      if (customer.blockedAt) return res.status(403).json({ error: 'This account is blocked.' })
      const { passwordHash, ...safeCustomer } = customer
      res.json({ customer: safeCustomer, token: signSession(customer) })
    } catch (error) { next(error) }
  })
  router.get('/me', authenticate, async (req, res, next) => {
    try {
      if (req.user.role !== 'CUSTOMER') return res.status(403).json({ error: 'Customer session required' })
      const customer = await prisma.customer.findUnique({ where: { id: req.user.sub }, select: { id: true, email: true, name: true, phone: true, verifiedAt: true } })
      if (!customer) return res.status(404).json({ error: 'Customer not found' })
      res.json({ customer })
    } catch (error) { next(error) }
  })
  return router
}
