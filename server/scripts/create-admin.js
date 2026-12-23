import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { pool, query } from '../src/db.js'
const email=process.env.ADMIN_EMAIL?.trim().toLowerCase(),password=process.env.ADMIN_PASSWORD
if(!email||!password||password.length<14)throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 14 characters) in server/.env.')
try{const hash=await bcrypt.hash(password,12);await query('INSERT INTO AdminUser(id,email,passwordHash) VALUES(?,?,?) ON DUPLICATE KEY UPDATE passwordHash=VALUES(passwordHash)',[randomUUID(),email,hash]);console.log(`Admin account ready: ${email}`)}finally{await pool.end()}
