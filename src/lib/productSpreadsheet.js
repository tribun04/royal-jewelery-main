const columns = ['sku', 'slug', 'name', 'category', 'regularPrice', 'discountPrice', 'stock', 'material', 'purity', 'color', 'weightGrams', 'description', 'imageUrls']

export function parseProductCsv(text) {
  const input = text.replace(/^\uFEFF/, '')
  const firstLine = input.split(/\r?\n/, 1)[0] || ''
  const delimiter = [',', ';', '\t'].sort((a, b) => firstLine.split(b).length - firstLine.split(a).length)[0]
  const rows = []
  let row = [], value = '', quoted = false
  for (let i = 0; i < input.length; i++) {
    const char = input[i]
    if (char === '"' && quoted && input[i + 1] === '"') { value += '"'; i++ }
    else if (char === '"') quoted = !quoted
    else if (char === delimiter && !quoted) { row.push(value); value = '' }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && input[i + 1] === '\n') i++
      row.push(value); value = ''
      if (row.some(cell => cell.trim())) rows.push(row)
      row = []
    } else value += char
  }
  row.push(value)
  if (row.some(cell => cell.trim())) rows.push(row)
  if (rows.length < 2) throw new Error('Skedari nuk përmban produkte.')
  const headers = rows.shift().map(header => header.trim().toLowerCase())
  for (const required of ['sku', 'name', 'category', 'regularprice', 'stock']) {
    if (!headers.includes(required)) throw new Error(`Mungon kolona e detyrueshme: ${required}.`)
  }
  return rows.map((cells, index) => ({
    line: index + 2,
    values: Object.fromEntries(headers.map((header, column) => [header, (cells[column] || '').trim()]))
  }))
}

export function productsToCsv(products) {
  const escape = value => `"${String(value ?? '').replace(/"/g, '""')}"`
  const rows = [columns, ...products.map(product => [
    product.sku, product.slug, product.name, product.category?.name || '',
    (product.regularPrice / 100).toFixed(2), product.discountPrice == null ? '' : (product.discountPrice / 100).toFixed(2),
    product.stock, product.material || '', product.purity || '', product.color || '', product.weightGrams ?? '',
    product.description || '', (product.images || []).map(image => image.url).join('|')
  ])]
  return `\uFEFF${rows.map(row => row.map(escape).join(',')).join('\r\n')}`
}
