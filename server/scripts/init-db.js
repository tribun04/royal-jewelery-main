import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { pool } from '../src/db.js'

const sql = (await readFile(new URL('../sql/schema.sql', import.meta.url), 'utf8')).replace(/^--.*$/gm, '')
const statements = sql.split(';').map(s => s.trim()).filter(Boolean)
const textColumns = [
  ['Product', 'description', 'MEDIUMTEXT NOT NULL'],
  ['Order', 'note', 'TEXT NULL'],
  ['OrderItem', 'configuration', 'TEXT NULL'],
  ['BlogPost', 'excerpt', 'TEXT NOT NULL'],
  ['BlogPost', 'content', 'MEDIUMTEXT NOT NULL'],
  ['StoreSetting', 'value', 'LONGTEXT NOT NULL'],
  ['ContactMessage', 'message', 'TEXT NOT NULL']
]
try {
  for (const statement of statements) {
    try { await pool.query(statement) }
    catch (error) { if (error.code !== 'ER_TABLE_EXISTS_ERROR' && error.code !== 'ER_DUP_KEYNAME' && error.code !== 'ER_FK_DUP_NAME' && !(error.code === 'ER_CANT_CREATE_TABLE' && error.errno === 1005 && String(error.sqlMessage).includes('errno: 121'))) throw error }
  }

  for (const [table, column, definition] of textColumns) {
    const [existing] = await pool.query(
      'SELECT DATA_TYPE AS dataType FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=? AND COLUMN_NAME=?',
      [table, column]
    )
    const targetType = definition.split(' ')[0].toLowerCase()
    if (existing[0]?.dataType.toLowerCase() !== targetType) {
      await pool.query(`ALTER TABLE \`${table}\` MODIFY COLUMN \`${column}\` ${definition}`)
    }
  }

  const [adminTokenVersion] = await pool.query(
    "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='AdminUser' AND COLUMN_NAME='tokenVersion' LIMIT 1"
  )
  if (!adminTokenVersion.length) {
    await pool.query('ALTER TABLE `AdminUser` ADD COLUMN `tokenVersion` INTEGER NOT NULL DEFAULT 0 AFTER `passwordHash`')
  }

  const [newsletterIndex] = await pool.query(
    "SELECT INDEX_NAME FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='Notification' AND INDEX_NAME='Notification_email_type_key' LIMIT 1"
  )
  if (!newsletterIndex.length) {
    await pool.query(
      'DELETE older FROM `Notification` older JOIN `Notification` newer ON older.email=newer.email AND older.type=newer.type AND (older.createdAt<newer.createdAt OR (older.createdAt=newer.createdAt AND older.id<newer.id)) WHERE older.email IS NOT NULL'
    )
    await pool.query('ALTER TABLE `Notification` ADD UNIQUE INDEX `Notification_email_type_key` (`email`,`type`)')
  }
  console.log(`MySQL schema ready (${statements.length} statements).`)
} finally { await pool.end() }
