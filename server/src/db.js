import mysql from 'mysql2/promise'

const connectionUrl = process.env.DATABASE_URL
if (!connectionUrl) throw new Error('DATABASE_URL is required.')
let parsed
try { parsed = new URL(connectionUrl) }
catch { throw new Error('DATABASE_URL must be a valid mysql:// connection URL.') }
if (parsed.protocol !== 'mysql:' || !parsed.hostname || !parsed.pathname.slice(1)) {
  throw new Error('DATABASE_URL must include a MySQL host and database name.')
}

export const pool = mysql.createPool({
  host: parsed.hostname,
  port: Number(parsed.port || 3306),
  user: decodeURIComponent(parsed.username),
  password: decodeURIComponent(parsed.password),
  database: decodeURIComponent(parsed.pathname.slice(1)),
  waitForConnections: true,
  connectionLimit: Number(process.env.DATABASE_POOL_SIZE || 10),
  connectTimeout: 10000,
  enableKeepAlive: true,
  timezone: 'Z',
  ...(process.env.DATABASE_SSL === 'true' ? { ssl: { rejectUnauthorized: true } } : {})
})

export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params)
  return rows
}

export async function transaction(work) {
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const result = await work(connection)
    await connection.commit()
    return result
  } catch (error) {
    try { await connection.rollback() } catch { /* Preserve the operation error. */ }
    throw error
  } finally {
    connection.release()
  }
}
