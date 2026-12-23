import 'dotenv/config'
import { query, pool } from './src/db.js'
try{const names=['Product','AdminUser','Customer','`Order`'];const counts={};for(const table of names){const [row]=await query(`SELECT COUNT(*) AS count FROM ${table}`);counts[table.replaceAll('`','')]=row.count}console.log(counts)}finally{await pool.end()}
