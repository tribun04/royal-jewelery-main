import mysql from 'mysql2/promise'

const connectionUrl = process.env.DATABASE_URL
if (!connectionUrl) throw new Error('DATABASE_URL is required.')
const parsed = new URL(connectionUrl)
if (parsed.protocol !== 'mysql:') throw new Error('DATABASE_URL must start with mysql://')
export const pool = mysql.createPool({ host: parsed.hostname, port: Number(parsed.port || 3306), user: decodeURIComponent(parsed.username), password: decodeURIComponent(parsed.password), database: decodeURIComponent(parsed.pathname.slice(1)), waitForConnections: true, connectionLimit: 10, timezone: 'Z' })
export async function query(sql, params = []) { const [rows] = await pool.execute(sql, params); return rows }
export async function transaction(work) { const connection = await pool.getConnection(); try { await connection.beginTransaction(); const result = await work(connection); await connection.commit(); return result } catch (error) { await connection.rollback(); throw error } finally { connection.release() } }
