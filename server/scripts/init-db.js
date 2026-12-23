import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { pool } from '../src/db.js'

const sql = (await readFile(new URL('../sql/schema.sql', import.meta.url), 'utf8')).replace(/^--.*$/gm, '')
const statements = sql.split(';').map(s => s.trim()).filter(Boolean)
try {
  for (const statement of statements) {
    try { await pool.query(statement) }
    catch (error) { if (error.code !== 'ER_TABLE_EXISTS_ERROR' && error.code !== 'ER_DUP_KEYNAME' && error.code !== 'ER_FK_DUP_NAME' && !(error.code === 'ER_CANT_CREATE_TABLE' && error.errno === 1005 && String(error.sqlMessage).includes('errno: 121'))) throw error }
  }
  console.log(`MySQL schema ready (${statements.length} statements).`)
} finally { await pool.end() }
