import 'dotenv/config'
import express from 'express'
import path from 'node:path'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { randomUUID, createHash } from 'node:crypto'
import { pool, query, transaction } from './src/db.js'
import { verifySocialIdentity } from './src/lib/social-auth.js'
import { orderSchema, registerSchema, loginSchema, parse } from './src/lib/validation.js'

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('Set a random JWT_SECRET of at least 32 characters in server/.env.')
const app = express()
const origins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map(s => s.trim()).filter(Boolean)
const siteOrigin = origins[0].replace(/\/$/, '')
app.disable('x-powered-by')
app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], baseUri: ["'self'"], objectSrc: ["'none'"], frameAncestors: ["'self'"], scriptSrc: ["'self'", 'https://accounts.google.com'], connectSrc: ["'self'", 'https://accounts.google.com', 'https://oauth2.googleapis.com'], frameSrc: ['https://accounts.google.com'], imgSrc: ["'self'", 'data:', 'https:'], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'], fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'] } } }))
app.use(cors({ origin: origins, credentials: true }))
app.use(express.json({ limit: '100kb' }))
const sendError = (res, error) => res.status(error.status || 500).json({ error: error.status ? error.message : 'Internal server error' })
const id = () => randomUUID()
const sign = (user, role = 'CUSTOMER') => jwt.sign({ sub: user.id, role }, process.env.JWT_SECRET, { expiresIn: '8h', issuer: 'royal-jewelry' })
function userFrom(req, role) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) throw Object.assign(new Error('Authentication required'), { status: 401 })
  const user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], issuer: 'royal-jewelry' })
  if (role && user.role !== role) throw Object.assign(new Error(`${role} session required`), { status: 403 })
  return user
}
async function productPayload(rows) {
  for (const p of rows) {
    p.images = await query('SELECT id,url,alt,position FROM ProductImage WHERE productId=? ORDER BY position', [p.id])
    p.variants = await query('SELECT id,name,value,sku,stock FROM ProductVariant WHERE productId=?', [p.id])
    p.price = Number(p.discountPrice ?? p.regularPrice) / 100
    p.compareAt = p.discountPrice ? Number(p.regularPrice) / 100 : null
    p.image = p.images[0]?.url || ''
    p.categorySlug = p.categorySlug || ''
  }
  return rows
}
const productSelect = 'SELECT p.*,c.name AS category,c.slug AS categorySlug FROM Product p JOIN Category c ON c.id=p.categoryId'

app.get('/api/health', async (_req, res) => { try { await query('SELECT 1'); res.json({ status: 'ok', database: 'ok' }) } catch { res.status(503).json({ status: 'error', database: 'unavailable' }) } })
app.get('/api/products', async (req, res) => {
  try {
    const where = ['p.active=1'], args = []
    if (req.query.category) { where.push('c.slug=?'); args.push(String(req.query.category)) }
    if (req.query.search) { where.push('p.name LIKE ?'); args.push(`%${String(req.query.search).slice(0,100)}%`) }
    for (const flag of ['featured','newArrival','bestSeller']) if (req.query[flag] === 'true') where.push(`p.${flag}=1`)
    const rows = await query(`${productSelect} WHERE ${where.join(' AND ')} ORDER BY p.createdAt DESC LIMIT 100`, args)
    res.json({ products: await productPayload(rows) })
  } catch (error) { sendError(res, error) }
})
app.get('/api/products/:slug', async (req, res) => {
  try { const rows = await query(`${productSelect} WHERE p.active=1 AND (p.id=? OR p.slug=? OR p.sku=?) LIMIT 1`, [req.params.slug,req.params.slug,req.params.slug]); if (!rows.length) return res.status(404).json({ error: 'Product not found' }); res.json({ product: (await productPayload(rows))[0] }) } catch (error) { sendError(res,error) }
})
app.get('/api/categories', async (_req,res) => { try { res.json({ categories: await query('SELECT * FROM Category ORDER BY name') }) } catch (error) { sendError(res,error) } })
app.get('/api/settings/announcement', async (_req,res) => { try { const [row]=await query('SELECT value FROM StoreSetting WHERE `key`=?',['announcement']); res.json({ announcement: row ? JSON.parse(row.value) : null }) } catch (error) { sendError(res,error) } })
app.get('/api/blog', async (_req,res) => { try { res.json({ posts: await query('SELECT * FROM BlogPost WHERE published=1 ORDER BY COALESCE(publishedAt,createdAt) DESC') }) } catch (error) { sendError(res,error) } })

const authLimit = rateLimit({ windowMs: 900000, limit: 30 })
app.post('/api/auth/register',authLimit,async (req,res) => { try { const d=parse(registerSchema,req.body), email=d.email.toLowerCase(); const [exists]=await query('SELECT id FROM Customer WHERE email=?',[email]); if(exists)return res.status(409).json({error:'Email already registered'}); const customer={id:id(),email,name:d.name,phone:d.phone||null}; await query('INSERT INTO Customer(id,email,passwordHash,name,phone) VALUES(?,?,?,?,?)',[customer.id,email,await bcrypt.hash(d.password,12),customer.name,customer.phone]); res.status(201).json({customer,token:sign(customer)}) } catch(e){sendError(res,e)} })
app.post('/api/auth/login',authLimit,async (req,res)=>{try{const d=parse(loginSchema,req.body),[u]=await query('SELECT * FROM Customer WHERE email=?',[d.email.toLowerCase()]);if(!u||u.blockedAt||!await bcrypt.compare(d.password,u.passwordHash))return res.status(401).json({error:'Email or password is incorrect'});const {passwordHash,...customer}=u;res.json({customer,token:sign(u)})}catch(e){sendError(res,e)}})
app.post('/api/auth/social',authLimit,async(req,res)=>{try{const d=req.body,claims=await verifySocialIdentity(d.provider,d.idToken,d.nonce),email=String(claims.email).toLowerCase(),subject=String(claims.sub);let [identity]=await query('SELECT c.* FROM OAuthIdentity o JOIN Customer c ON c.id=o.customerId WHERE o.provider=? AND o.subject=?',[d.provider,subject]);let u=identity;if(!u){[u]=await query('SELECT * FROM Customer WHERE email=?',[email]);if(u?.blockedAt)return res.status(403).json({error:'This account is blocked.'});if(!u){u={id:id(),email,name:String(claims.name||d.name||email.split('@')[0]).slice(0,100),passwordHash:await bcrypt.hash(randomUUID(),12)};await query('INSERT INTO Customer(id,email,passwordHash,name,verifiedAt) VALUES(?,?,?,?,UTC_TIMESTAMP())',[u.id,email,u.passwordHash,u.name])}await query('INSERT IGNORE INTO OAuthIdentity(id,customerId,provider,subject) VALUES(?,?,?,?)',[id(),u.id,d.provider,subject])}const {passwordHash,...customer}=u;res.json({customer,token:sign(u)})}catch(e){sendError(res,e)}})
app.get('/api/auth/me',async(req,res)=>{try{const u=userFrom(req,'CUSTOMER'),[customer]=await query('SELECT id,email,name,phone,verifiedAt FROM Customer WHERE id=?',[u.sub]);if(!customer)return res.status(404).json({error:'Customer not found'});res.json({customer})}catch(e){sendError(res,e)}})

app.post('/api/contact',async(req,res)=>{try{const d=req.body;if(!d.name||!d.email||!d.message)return res.status(400).json({error:'Name, email and message are required'});await query('INSERT INTO ContactMessage(id,name,email,message) VALUES(?,?,?,?)',[id(),String(d.name).slice(0,100),String(d.email).toLowerCase().slice(0,254),String(d.message).slice(0,5000)]);res.status(202).json({accepted:true})}catch(e){sendError(res,e)}})
app.post('/api/newsletter',async(req,res)=>{try{const email=String(req.body.email||'').trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(email))return res.status(400).json({error:'Enter a valid email address'});await query("INSERT INTO Notification(id,email,type,status) VALUES(?,?,'NEWSLETTER','subscribed') ON DUPLICATE KEY UPDATE status='subscribed'",[id(),email]);res.status(202).json({accepted:true,emailSent:false})}catch(e){sendError(res,e)}})
app.get('/api/newsletter/unsubscribe',async(req,res)=>{try{const c=jwt.verify(String(req.query.token||''),process.env.JWT_SECRET);if(c.purpose!=='newsletter-unsubscribe')return res.status(400).json({error:'Invalid unsubscribe link'});await query("UPDATE Notification SET status='unsubscribed' WHERE email=? AND type='NEWSLETTER' AND status='subscribed'",[c.email]);res.json({unsubscribed:true})}catch{res.status(400).json({error:'This unsubscribe link is invalid or expired.'})}})

app.get('/api/orders/payment-options',(_req,res)=>res.json({cashOnDelivery:{enabled:true},bankTransfer:{enabled:Boolean(process.env.BANK_IBAN),bankName:process.env.BANK_NAME||'',accountName:process.env.BANK_ACCOUNT_NAME||'',iban:process.env.BANK_IBAN||''},card:{enabled:false}}))
app.post('/api/orders',rateLimit({windowMs:900000,limit:20}),async(req,res)=>{try{const d=parse(orderSchema,req.body);if(d.paymentMethod==='paysera')return res.status(503).json({error:'Card payments are not enabled.'});if(d.paymentMethod==='bank_transfer'&&!process.env.BANK_IBAN)return res.status(503).json({error:'Bank transfer details are not configured.'});const items=[],ids=[...new Set(d.items.map(i=>String(i.productId)))],marks=ids.map(()=>'?').join(',');const products=await query(`SELECT * FROM Product WHERE active=1 AND (id IN (${marks}) OR sku IN (${marks}) OR slug IN (${marks}))`,[...ids,...ids,...ids]);const map=new Map();products.forEach(p=>[p.id,p.sku,p.slug].forEach(k=>map.set(k,p)));let subtotal=0;for(const line of d.items){const p=map.get(String(line.productId));if(!p)throw Object.assign(new Error('Product unavailable'),{status:400});let variant=null;if(line.variantId){[variant]=await query('SELECT * FROM ProductVariant WHERE id=? AND productId=?',[line.variantId,p.id]);if(!variant)throw Object.assign(new Error('Product variant unavailable'),{status:400})}const unitPrice=Number(p.discountPrice??p.regularPrice);subtotal+=unitPrice*line.quantity;items.push({id:id(),productId:p.id,variantId:variant?.id||null,name:p.name,sku:variant?.sku||p.sku,unitPrice,quantity:line.quantity,variant:variant?`${variant.name}: ${variant.value}`:null,configuration:line.configuration?JSON.stringify(line.configuration):null})}const shipping=subtotal>=10000?0:400,total=subtotal+shipping,orderId=id(),number=`RJ-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0,5).toUpperCase()}`;await transaction(async c=>{for(const item of items){const table=item.variantId?'ProductVariant':'Product',where=item.variantId?'id=?':'id=?';const [stock]=await c.execute(`SELECT stock FROM ${table} WHERE ${where} FOR UPDATE`,[item.variantId||item.productId]);if(!stock.length||stock[0].stock<item.quantity)throw Object.assign(new Error(`Insufficient stock for ${item.name}`),{status:409});await c.execute(`UPDATE ${table} SET stock=stock-? WHERE id=?`,[item.quantity,item.variantId||item.productId])}await c.execute('INSERT INTO `Order`(id,orderNumber,customerName,email,phone,city,address,note,subtotal,shipping,total) VALUES(?,?,?,?,?,?,?,?,?,?,?)',[orderId,number,d.name,d.email||null,d.phone,d.city,d.address,d.note||null,subtotal,shipping,total]);for(const item of items){await c.execute('INSERT INTO OrderItem(id,orderId,productId,variantId,name,sku,unitPrice,quantity,variant,configuration) VALUES(?,?,?,?,?,?,?,?,?,?)',[item.id,orderId,item.productId,item.variantId,item.name,item.sku,item.unitPrice,item.quantity,item.variant,item.configuration]);await c.execute("INSERT INTO InventoryMovement(id,productId,quantity,reason,orderId) VALUES(?,?,?,'ORDER_RESERVED',?)",[id(),item.productId,-item.quantity,orderId])}await c.execute('INSERT INTO Payment(id,orderId,provider,status,amount,idempotencyKey) VALUES(?,?,? ,\'PENDING\',?,?)',[id(),orderId,d.paymentMethod,total,id()]);await c.execute("INSERT INTO Shipment(id,orderId,method) VALUES(?,?,'standard')",[id(),orderId])});res.status(201).json({message:'Order created.',order:{id:orderId,orderNumber:number,status:'PENDING',paymentStatus:'PENDING',subtotal,shipping,total}})}catch(e){sendError(res,e)}})
app.get('/api/orders/track/:orderNumber',async(req,res)=>{try{const phone=String(req.query.phone||'').trim();if(phone.length<5)return res.status(400).json({error:'Enter the phone number used for this order'});const [order]=await query('SELECT o.orderNumber,o.status,o.paymentStatus,o.createdAt,o.city,s.courier,s.trackingNumber,s.status AS shipmentStatus,s.locationLatitude,s.locationLongitude,s.locationLabel,s.locationUpdatedAt FROM `Order` o LEFT JOIN Shipment s ON s.orderId=o.id WHERE o.orderNumber=? AND o.phone=?',[req.params.orderNumber,phone]);if(!order)return res.status(404).json({error:'Order not found for those details'});order.shipment={courier:order.courier,trackingNumber:order.trackingNumber,status:order.shipmentStatus,locationLatitude:order.locationLatitude,locationLongitude:order.locationLongitude,locationLabel:order.locationLabel,locationUpdatedAt:order.locationUpdatedAt};res.json({order})}catch(e){sendError(res,e)}})
app.get('/api/orders/mine',async(req,res)=>{try{const u=userFrom(req,'CUSTOMER'),orders=await query('SELECT * FROM `Order` WHERE customerId=? ORDER BY createdAt DESC',[u.sub]);for(const o of orders)o.items=await query('SELECT * FROM OrderItem WHERE orderId=?',[o.id]);res.json({orders})}catch(e){sendError(res,e)}})

app.post('/api/admin/login',rateLimit({windowMs:900000,limit:10}),async(req,res)=>{try{const email=String(req.body.email||'').toLowerCase(),[a]=await query('SELECT * FROM AdminUser WHERE email=?',[email]);if(!a||!await bcrypt.compare(String(req.body.password||''),a.passwordHash))return res.status(401).json({error:'Invalid admin credentials'});res.json({token:sign(a,'ADMIN')})}catch(e){sendError(res,e)}})
app.use('/api/admin',async(req,res,next)=>{try{const u=userFrom(req,'ADMIN'),[a]=await query('SELECT id FROM AdminUser WHERE id=?',[u.sub]);if(!a)return res.status(403).json({error:'Admin access required'});req.admin=u;next()}catch(e){sendError(res,e)}})
app.get('/api/admin/overview',async(_req,res)=>{try{const [[orders],[products],[paid],[revenue]] = await Promise.all([query('SELECT COUNT(*) AS n FROM `Order`'),query('SELECT COUNT(*) AS n FROM Product WHERE active=1'),query("SELECT COUNT(*) AS n FROM `Order` WHERE paymentStatus='PAID'"),query("SELECT COALESCE(SUM(total),0) AS n FROM `Order` WHERE paymentStatus='PAID'")]);res.json({orders:orders.n,products:products.n,paid:paid.n,lowStock:0,revenue:revenue.n})}catch(e){sendError(res,e)}})
app.get('/api/admin/products',async(_req,res)=>{try{res.json({products:await productPayload(await query(`${productSelect} ORDER BY p.createdAt DESC`))})}catch(e){sendError(res,e)}})
app.get('/api/admin/orders',async(_req,res)=>{try{const orders=await query('SELECT * FROM `Order` ORDER BY createdAt DESC LIMIT 200');for(const o of orders){o.items=await query('SELECT * FROM OrderItem WHERE orderId=?',[o.id]);[o.shipment]=await query('SELECT * FROM Shipment WHERE orderId=?',[o.id]);[o.payment]=await query('SELECT * FROM Payment WHERE orderId=?',[o.id])}res.json({orders})}catch(e){sendError(res,e)}})
app.get('/api/admin/customers',async(_req,res)=>{try{res.json({customers:await query('SELECT id,name,email,phone,createdAt,blockedAt FROM Customer ORDER BY createdAt DESC LIMIT 500')})}catch(e){sendError(res,e)}})
app.get('/api/admin/blog',async(_req,res)=>{try{res.json({posts:await query('SELECT * FROM BlogPost ORDER BY createdAt DESC')})}catch(e){sendError(res,e)}})
app.get('/api/admin/store-settings',async(_req,res)=>{try{const rows=await query('SELECT `key`,value FROM StoreSetting'),settings=Object.fromEntries(rows.map(r=>[r.key,JSON.parse(r.value)]));res.json({settings})}catch(e){sendError(res,e)}})
app.get('/api/admin/announcement',async(_req,res)=>{try{const [r]=await query('SELECT value FROM StoreSetting WHERE `key`=?',['announcement']);res.json({announcement:r?JSON.parse(r.value):{}})}catch(e){sendError(res,e)}})
app.get('/api/admin/contact-messages',async(_req,res)=>{try{res.json({messages:await query('SELECT * FROM ContactMessage ORDER BY createdAt DESC LIMIT 200')})}catch(e){sendError(res,e)}})
app.get('/api/admin/audit-logs',async(_req,res)=>{try{res.json({logs:await query('SELECT l.*,a.email AS adminEmail FROM AuditLog l LEFT JOIN AdminUser a ON a.id=l.adminId ORDER BY l.createdAt DESC LIMIT 300')})}catch(e){sendError(res,e)}})

app.get('/sitemap.xml',async(_req,res)=>{try{const [products,posts]=await Promise.all([query('SELECT sku,updatedAt FROM Product WHERE active=1'),query('SELECT slug,updatedAt FROM BlogPost WHERE published=1')]);const paths=['/','/shop','/categories','/new-arrivals','/best-sellers','/offers','/blog','/about','/contact','/faq','/shipping','/returns','/privacy','/terms'];const urls=[...paths.map(p=>`${siteOrigin}${p}`),...products.map(p=>`${siteOrigin}/product/${encodeURIComponent(p.sku)}`),...posts.map(p=>`${siteOrigin}/blog/${encodeURIComponent(p.slug)}`)];res.type('application/xml').send(`<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${u}</loc></url>`).join('')}</urlset>`)}catch(e){sendError(res,e)}})
app.get('/robots.txt',(_req,res)=>res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${siteOrigin}/sitemap.xml\n`))
const frontendDist=path.resolve(process.cwd(),'../dist');app.use(express.static(frontendDist,{index:false}));app.get('*',(req,res,next)=>req.path.startsWith('/api/')?res.status(404).json({error:'API route not found'}):res.sendFile(path.join(frontendDist,'index.html'),e=>e&&next(e)))
app.use((err,_req,res,_next)=>{console.error(err);sendError(res,err)})
const port=Number(process.env.PORT||4000),server=app.listen(port,()=>console.log(`Royal Jewelry API listening on ${port}`));server.on('error',e=>{console.error(`Could not listen on port ${port}: ${e.message}`);process.exitCode=1})
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(async()=>{await pool.end();process.exit(0)}))
