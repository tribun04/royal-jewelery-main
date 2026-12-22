
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import bcrypt from 'bcryptjs'
import nodemailer from 'nodemailer'
import { createHash, randomBytes } from 'node:crypto'
import { z } from 'zod'

const TOKEN_EXPIRY_MINUTES = 30

const forgotSchema = z.object({
  email: z.string().trim().email().max(254)
})

const resetSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/i),
  password: z.string().min(10).max(128)
})

const hashToken = token =>
  createHash('sha256').update(token).digest('hex')

const genericResponse = {
  message: 'If an account exists with this email, you will receive password reset instructions.'
}

export function passwordResetRouter(prisma) {
  const router = Router()

  const transporter =
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
      ? nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 465),
          secure: Number(process.env.SMTP_PORT || 465) === 465,
          auth: {
  user: process.env.SMTP_USER,
  pass: process.env.SMTP_PASS
}
        })
      : null

  const forgotLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false
  })

  const resetLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false
  })

  // REQUEST PASSWORD RESET
  router.post('/forgot-password', forgotLimiter, async (req, res, next) => {
    try {
      const parsed = forgotSchema.safeParse(req.body)

      if (!parsed.success) {
        return res.status(400).json({ error: 'Please enter a valid email address.' })
      }

      const email = parsed.data.email.toLowerCase()

      const customer = await prisma.customer.findUnique({
        where: { email },
        select: {
          id: true,
          email: true,
          blockedAt: true
        }
      })

      // Never reveal whether an account exists.
      if (!customer || customer.blockedAt) {
        return res.json(genericResponse)
      }

      if (!transporter || !process.env.FRONTEND_URL) {
        console.error('Password reset email is not configured.')
        return res.json(genericResponse)
      }

      const rawToken = randomBytes(32).toString('hex')
      const tokenHash = hashToken(rawToken)
      const expiresAt = new Date(
        Date.now() + TOKEN_EXPIRY_MINUTES * 60 * 1000
      )

      await prisma.$transaction(async tx => {
        await tx.passwordResetToken.deleteMany({
          where: {
            customerId: customer.id,
            usedAt: null
          }
        })

        await tx.passwordResetToken.create({
          data: {
            customerId: customer.id,
            tokenHash,
            expiresAt
          }
        })
      })

      const frontendUrl = process.env.FRONTEND_URL
        .split(',')[0]
        .trim()
        .replace(/\/$/, '')

      const resetUrl =
        `${frontendUrl}/reset-password?token=${rawToken}`

      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: customer.email,
          subject: 'Reset your Royal Jewelry password',
          text: `You requested a password reset for your Royal Jewelry account.

Open this link to create a new password:
${resetUrl}

This link expires in 30 minutes. If you did not request this, ignore this email.`,
          html: `
         
<div style="margin:0;padding:40px 15px;background-color:#f5f1e9;font-family:Arial,Helvetica,sans-serif;color:#29251f;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e9e0d3;border-radius:14px;overflow:hidden;">

    <div style="padding:36px 30px 28px;text-align:center;background:#29251f;">
      <div style="font-size:11px;letter-spacing:5px;text-transform:uppercase;color:#d6b77e;margin-bottom:12px;">ELEGANCE IN EVERY DETAIL</div>
      <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:32px;font-weight:normal;letter-spacing:3px;color:#ffffff;">ROYAL <span style="color:#d6b77e;">JEWELRY</span></h1>
      <div style="width:42px;height:1px;background:#c5a477;margin:20px auto 0;"></div>
    </div>

    <div style="padding:42px 38px 35px;text-align:center;">
      <div style="width:58px;height:58px;margin:0 auto 24px;border:1px solid #e7d9c2;border-radius:50%;line-height:58px;font-size:25px;color:#a47b4d;">✧</div>

      <p style="margin:0 0 12px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#a47b4d;">ACCOUNT SECURITY</p>

      <h2 style="margin:0 0 18px;font-family:Georgia,'Times New Roman',serif;font-size:29px;font-weight:normal;color:#29251f;">Reset Your Password</h2>

      <p style="margin:0 auto 28px;max-width:420px;font-size:15px;line-height:1.9;color:#716b63;">
        We received a request to reset the password associated with your Royal Jewelry account. To create a new password and regain access to your account, simply use the button below.
      </p>

      <div style="margin:32px 0;">
        <a href="${resetUrl}" style="display:inline-block;padding:16px 38px;background:#a47b4d;color:#ffffff;text-decoration:none;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;border-radius:4px;">
          Reset My Password
        </a>
      </div>

      <p style="margin:25px 0 8px;font-size:13px;line-height:1.8;color:#817b72;">
        For your security, this link will expire in <strong style="color:#29251f;">30 minutes</strong>.
      </p>

      <p style="margin:0;font-size:13px;line-height:1.8;color:#817b72;">
        If you did not request a password reset, you can safely ignore this email. Your account will remain unchanged.
      </p>
    </div>

    <div style="padding:24px 30px;background:#faf8f3;border-top:1px solid #eee7dc;text-align:center;">
      <p style="margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:17px;color:#a47b4d;letter-spacing:1px;">Royal Jewelry</p>
      <p style="margin:0 0 12px;font-size:11px;line-height:1.7;color:#91897e;">Timeless elegance. Exceptional details.</p>
      <p style="margin:0;font-size:10px;color:#aaa196;">© ${new Date().getFullYear()} Royal Jewelry. All rights reserved.</p>
    </div>

  </div>
</div>

          `
        })
      } catch (mailError) {
        console.error('Password reset email failed:', mailError)

        await prisma.passwordResetToken.deleteMany({
          where: { tokenHash }
        })
      }

      return res.json(genericResponse)
    } catch (error) {
      next(error)
    }
  })

  // RESET PASSWORD
  router.post('/reset-password', resetLimiter, async (req, res, next) => {
    try {
      const parsed = resetSchema.safeParse(req.body)

      if (!parsed.success) {
        return res.status(400).json({
          error: 'Invalid token or password. Password must contain 10–128 characters.'
        })
      }

      const { token, password } = parsed.data
      const tokenHash = hashToken(token)
      const now = new Date()

      const passwordHash = await bcrypt.hash(password, 12)

      const result = await prisma.$transaction(async tx => {
        const resetToken = await tx.passwordResetToken.findFirst({
          where: {
            tokenHash,
            usedAt: null,
            expiresAt: { gt: now }
          },
          select: {
            id: true,
            customerId: true
          }
        })

        if (!resetToken) return false

        // Claim the token exactly once.
        const claimed = await tx.passwordResetToken.updateMany({
          where: {
            id: resetToken.id,
            usedAt: null,
            expiresAt: { gt: now }
          },
          data: {
            usedAt: now
          }
        })

        if (claimed.count !== 1) return false

        await tx.customer.update({
          where: { id: resetToken.customerId },
          data: { passwordHash }
        })

        // Invalidate any other outstanding reset links.
        await tx.passwordResetToken.updateMany({
          where: {
            customerId: resetToken.customerId,
            usedAt: null
          },
          data: { usedAt: now }
        })

        return true
      })

      if (!result) {
        return res.status(400).json({
          error: 'This reset link is invalid or has expired.'
        })
      }

      return res.json({
        message: 'Your password has been changed successfully.'
      })
    } catch (error) {
      next(error)
    }
  })

  return router
}
