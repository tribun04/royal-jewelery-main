import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { pool } from '../src/db.js'

const source = new URL('../data/catalog-additions.csv', import.meta.url)
const categorySlugs = new Map([
  ['Unaza', 'rings'],
  ['Qafore', 'necklaces'],
  ['Varëse', 'pendants'],
  ['Byzylykë', 'bracelets'],
  ['Vathë', 'earrings'],
  ['Sete', 'sets']
])

function parseCsv(text) {
  const input = text.replace(/^\uFEFF/, '')
  const firstLine = input.split(/\r?\n/, 1)[0] || ''
  const delimiter = [',', ';', '\t'].sort((a, b) => firstLine.split(b).length - firstLine.split(a).length)[0]
  const rows = []
  let row = [], value = '', quoted = false

  for (let index = 0; index < input.length; index++) {
    const char = input[index]
    if (char === '"' && quoted && input[index + 1] === '"') {
      value += '"'
      index++
    } else if (char === '"') {
      quoted = !quoted
    } else if (char === delimiter && !quoted) {
      row.push(value)
      value = ''
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && input[index + 1] === '\n') index++
      row.push(value)
      value = ''
      if (row.some(cell => cell.trim())) rows.push(row)
      row = []
    } else {
      value += char
    }
  }

  row.push(value)
  if (row.some(cell => cell.trim())) rows.push(row)
  if (quoted) throw new Error('The catalog CSV contains an unclosed quoted field.')
  return rows
}

function parseProducts(text) {
  const rows = parseCsv(text)
  if (rows.length < 2) throw new Error('The catalog CSV does not contain products.')

  const headers = rows.shift().map(header => header.trim().toLowerCase())
  const required = ['sku', 'slug', 'name', 'category', 'regularprice', 'discountprice', 'stock', 'material', 'purity', 'color', 'weightgrams', 'description', 'imageurls']
  for (const header of required) {
    if (!headers.includes(header)) throw new Error(`Missing CSV column: ${header}`)
  }

  const products = rows.map((cells, index) => {
    const values = Object.fromEntries(headers.map((header, column) => [header, (cells[column] || '').trim()]))
    const regularPrice = Number(values.regularprice)
    const discountPrice = values.discountprice ? Number(values.discountprice) : null
    const stock = Number(values.stock)
    const weightGrams = values.weightgrams ? Number(values.weightgrams) : null
    const category = values.category
    const imageUrls = values.imageurls.split('|').map(url => url.trim()).filter(Boolean)

    if (!values.sku || !values.slug || !values.name || !categorySlugs.has(category)) {
      throw new Error(`Invalid identity or category on CSV row ${index + 2}.`)
    }
    if (!Number.isFinite(regularPrice) || regularPrice <= 0 || (discountPrice != null && (!Number.isFinite(discountPrice) || discountPrice <= 0 || discountPrice >= regularPrice))) {
      throw new Error(`Invalid price on CSV row ${index + 2}.`)
    }
    if (!Number.isInteger(stock) || stock < 0 || (weightGrams != null && (!Number.isFinite(weightGrams) || weightGrams <= 0))) {
      throw new Error(`Invalid stock or weight on CSV row ${index + 2}.`)
    }
    if (!values.description || imageUrls.length === 0 || imageUrls.some(url => !/^https?:\/\//i.test(url))) {
      throw new Error(`Missing description or valid image on CSV row ${index + 2}.`)
    }

    return {
      sku: values.sku,
      slug: values.slug,
      name: values.name,
      category,
      regularPrice: Math.round(regularPrice * 100),
      discountPrice: discountPrice == null ? null : Math.round(discountPrice * 100),
      stock,
      material: values.material,
      purity: values.purity,
      color: values.color,
      weightGrams,
      description: values.description,
      imageUrls
    }
  })

  const skus = products.map(product => product.sku)
  const slugs = products.map(product => product.slug)
  if (new Set(skus).size !== skus.length || new Set(slugs).size !== slugs.length) {
    throw new Error('The catalog CSV contains duplicate SKUs or slugs.')
  }
  return products
}

const products = parseProducts(await readFile(source, 'utf8'))
const connection = await pool.getConnection()
let inserted = 0
let updated = 0
let imagesAdded = 0
const categoryIds = new Map()

try {
  await connection.beginTransaction()

  for (const product of products) {
    if (!categoryIds.has(product.category)) {
      const categorySlug = categorySlugs.get(product.category)
      const [existingByName] = await connection.execute('SELECT id FROM Category WHERE name=? LIMIT 1', [product.category])
      let categoryId = existingByName[0]?.id

      if (!categoryId) {
        const [existingBySlug] = await connection.execute('SELECT id,name FROM Category WHERE slug=? LIMIT 1', [categorySlug])
        if (existingBySlug[0] && existingBySlug[0].name !== product.category) {
          throw new Error(`Category slug conflict: ${categorySlug}`)
        }
        categoryId = existingBySlug[0]?.id || randomUUID()
        if (!existingBySlug[0]) {
          await connection.execute('INSERT INTO Category(id,name,slug) VALUES(?,?,?)', [categoryId, product.category, categorySlug])
        }
      }
      categoryIds.set(product.category, categoryId)
    }

    const categoryId = categoryIds.get(product.category)
    const [existingProducts] = await connection.execute('SELECT id FROM Product WHERE sku=? LIMIT 1', [product.sku])
    const productId = existingProducts[0]?.id || randomUUID()
    if (existingProducts[0]) updated++
    else inserted++

    await connection.execute(
      `INSERT INTO Product
        (id,sku,slug,name,description,categoryId,material,purity,weightGrams,color,regularPrice,discountPrice,stock,minStock,featured,newArrival,bestSeller,active,updatedAt)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,3,0,1,0,1,UTC_TIMESTAMP(3))
       ON DUPLICATE KEY UPDATE
        slug=VALUES(slug),name=VALUES(name),description=VALUES(description),categoryId=VALUES(categoryId),material=VALUES(material),purity=VALUES(purity),weightGrams=VALUES(weightGrams),color=VALUES(color),regularPrice=VALUES(regularPrice),discountPrice=VALUES(discountPrice),stock=VALUES(stock),newArrival=1,active=1,updatedAt=UTC_TIMESTAMP(3)`,
      [productId, product.sku, product.slug, product.name, product.description, categoryId, product.material || null, product.purity || null, product.weightGrams, product.color || null, product.regularPrice, product.discountPrice, product.stock]
    )

    const [existingImages] = await connection.execute('SELECT id FROM ProductImage WHERE productId=? LIMIT 1', [productId])
    if (!existingImages.length) {
      for (const [position, url] of product.imageUrls.entries()) {
        await connection.execute('INSERT INTO ProductImage(id,productId,url,alt,position) VALUES(?,?,?,?,?)', [randomUUID(), productId, url, product.name, position])
        imagesAdded++
      }
    }
  }

  await connection.commit()
  console.log(`Catalog imported: ${inserted} added, ${updated} updated, ${categoryIds.size} categories ready, ${imagesAdded} images added.`)
} catch (error) {
  await connection.rollback()
  throw error
} finally {
  connection.release()
  await pool.end()
}
