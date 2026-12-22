import { Router } from 'express'
import { z } from 'zod'
import { parse } from '../lib/validation.js'
import jwt from 'jsonwebtoken'
import { escapeHtml, sendEmail, unsubscribeUrl } from '../lib/email.js'

export function miscRouter(prisma) {
  const router = Router()
  const announcementDefaults = {
    en: 'FREE SHIPPING ON ORDERS OVER €100 · TIMELESS ELEGANCE',
    de: 'KOSTENLOSER VERSAND AB 100 € · ZEITLOSE ELEGANZ',
    fr: 'LIVRAISON OFFERTE DÈS 100 € · ÉLÉGANCE INTEMPORELLE'
  }
  router.get('/settings/announcement', async (_req, res, next) => {
    try {
      const setting = await prisma.storeSetting.findUnique({ where: { key: 'announcement' } })
      let messages = announcementDefaults
      if (setting) {
        try { messages = { ...announcementDefaults, ...JSON.parse(setting.value) } } catch {}
      }
      res.json({ announcement: messages })
    } catch (error) { next(error) }
  })
  router.get('/blog', async (_req, res, next) => {
    try { res.json({ posts: await prisma.blogPost.findMany({ where: { published: true }, orderBy: { createdAt: 'desc' } }) }) } catch (error) { next(error) }
  })
  router.get('/categories', async (_req, res, next) => {
    try { res.json({ categories: await prisma.category.findMany({ orderBy: { name: 'asc' } }) }) } catch (error) { next(error) }
  })
  router.post('/contact', async (req, res, next) => {
    try {
      const data = parse(z.object({ name: z.string().trim().min(2).max(100), email: z.string().email().max(254), message: z.string().trim().min(5).max(3000) }), req.body)
      const contactMessage = await prisma.contactMessage.create({ data: { name: data.name, email: data.email.toLowerCase(), message: data.message } })
      res.status(202).json({ accepted: true, id: contactMessage.id })
    } catch (error) { next(error) }
  })
  router.post('/newsletter', async (req, res, next) => {
    try {
      const data = parse(z.object({ email: z.string().trim().email().max(254), marketingConsent: z.literal(true), language: z.enum(['en', 'de', 'fr']).default('en') }), req.body)
      const email = data.email.toLowerCase()
      const existing = await prisma.notification.findFirst({ where: { email, type: 'NEWSLETTER' } })
      if (existing?.status === 'subscribed') return res.status(202).json({ accepted: true, alreadySubscribed: true })
      if (existing) await prisma.notification.update({ where: { id: existing.id }, data: { status: 'subscribed' } })
      else await prisma.notification.create({ data: { email, type: 'NEWSLETTER', status: 'subscribed' } })
      const welcome = {
        en: ['A little Royal sparkle for your inbox', 'Thank you for joining the Royal Jewelry newsletter. We will share new collections, selected offers and jewellery inspiration with you.'],
        de: ['Ein wenig Royal Glanz für dein Postfach', 'Vielen Dank für deine Anmeldung. Wir senden dir Neuheiten, ausgewählte Angebote und Inspiration rund um Schmuck.'],
        fr: ['Un peu d’éclat Royal dans votre boîte mail', 'Merci pour votre inscription. Vous recevrez nos nouveautés, une sélection d’offres et des inspirations autour du bijou.']
      }[data.language]
      const unsubscribe = unsubscribeUrl(email)
      let emailSent = false
      try { emailSent = await sendEmail({ to: email, subject: welcome[0], html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:40px 24px;color:#29251f"><p style="letter-spacing:3px;color:#a9854d">ROYAL JEWELRY</p><h1 style="font-family:Georgia,serif;font-weight:400">${escapeHtml(welcome[0])}</h1><p style="line-height:1.8;color:#6f675c">${escapeHtml(welcome[1])}</p><p><a href="${escapeHtml((process.env.FRONTEND_URL || 'http://localhost:5173').split(',')[0].trim())}/offers" style="display:inline-block;padding:14px 20px;background:#29251f;color:white;text-decoration:none">${data.language === 'fr' ? 'Découvrir les offres' : data.language === 'de' ? 'Angebote entdecken' : 'Explore current offers'}</a></p><p style="font-size:12px;color:#81796e">${data.language === 'fr' ? 'Vous pouvez vous désinscrire à tout moment.' : data.language === 'de' ? 'Du kannst dich jederzeit abmelden.' : 'You can unsubscribe at any time.'} <a href="${escapeHtml(unsubscribe)}">${data.language === 'fr' ? 'Se désinscrire' : data.language === 'de' ? 'Abmelden' : 'Unsubscribe'}</a></p></div>` }) } catch { emailSent = false }
      res.status(202).json({ accepted: true, emailSent })
    } catch (error) { next(error) }
  })
  router.get('/newsletter/unsubscribe', async (req, res, next) => {
    try {
      const claims = jwt.verify(String(req.query.token || ''), process.env.JWT_SECRET)
      if (claims.purpose !== 'newsletter-unsubscribe' || typeof claims.email !== 'string') return res.status(400).json({ error: 'Invalid unsubscribe link.' })
      await prisma.notification.updateMany({ where: { email: claims.email, type: 'NEWSLETTER', status: 'subscribed' }, data: { status: 'unsubscribed' } })
      res.json({ unsubscribed: true })
    } catch (error) { if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') return res.status(400).json({ error: 'This unsubscribe link is invalid or expired.' }); next(error) }
  })
  return router
}
