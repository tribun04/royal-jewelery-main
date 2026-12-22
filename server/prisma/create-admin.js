import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '../generated/prisma/index.js'

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 14) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 14 characters) before creating the admin user.')
  process.exit(1)
}
const prisma = new PrismaClient()
try {
  const email = ADMIN_EMAIL.trim().toLowerCase()
  await prisma.adminUser.upsert({ where: { email }, update: { passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) }, create: { email, passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) } })
  console.log(`Admin account ready: ${email}`)
} finally { await prisma.$disconnect() }
