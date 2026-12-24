import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { pool, query } from '../src/db.js'
const email=process.env.ADMIN_EMAIL?.trim().toLowerCase(),password=process.env.ADMIN_PASSWORD
if(!email||email.length>191||!/^\S+@\S+\.\S+$/.test(email)||!password||password.length<14||/^replace-with-/i.test(password))throw new Error('Set a valid ADMIN_EMAIL and a unique ADMIN_PASSWORD of at least 14 characters in server/.env.')
try{const hash=await bcrypt.hash(password,12);await query('INSERT INTO AdminUser(id,email,passwordHash) VALUES(?,?,?) ON DUPLICATE KEY UPDATE passwordHash=VALUES(passwordHash),tokenVersion=tokenVersion+1',[randomUUID(),email,hash]);console.log(`Admin account ready: ${email}`)}finally{await pool.end()}
