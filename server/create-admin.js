
import 'dotenv/config'
import { PrismaClient } from './generated/prisma/index.js'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL dhe ADMIN_PASSWORD mungojnÃ« nÃ« .env')
  }

  if (password.length < 12) {
    throw new Error('FjalÃ«kalimi duhet tÃ« ketÃ« sÃ« paku 12 karaktere.')
  }

  const passwordHash = await bcrypt.hash(password, 12)

  const admin = await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash }
  })

  console.log('Admin u krijua/azhurnua me sukses!')
  console.log('Email:', admin.email)
}

createAdmin()
  .catch(error => {
    console.error('Gabim:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

