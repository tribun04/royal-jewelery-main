import { createHash, timingSafeEqual } from 'node:crypto'

export function payseraEnabled() {
  const testModeSafe = process.env.NODE_ENV !== 'production' || process.env.PAYSERA_TEST_MODE !== 'true'
  return process.env.PAYMENT_PROVIDER === 'paysera' && testModeSafe && Boolean(process.env.PAYSERA_CLIENT_ID && process.env.PAYSERA_CLIENT_SECRET && process.env.API_PUBLIC_URL && process.env.FRONTEND_URL)
}

export function bankTransferDetails() {
  const details = { bankName: process.env.BANK_NAME || '', accountName: process.env.BANK_ACCOUNT_NAME || '', iban: process.env.BANK_IBAN || '', bic: process.env.BANK_BIC || '' }
  return { enabled: Boolean(details.bankName && details.accountName && details.iban), ...details }
}

export function createPayseraUrl({ orderNumber, amount, returnToken, customer }) {
  if (!payseraEnabled()) return null
  const frontend = process.env.FRONTEND_URL.split(',')[0].trim().replace(/\/$/, '')
  const params = new URLSearchParams({
    projectid: process.env.PAYSERA_CLIENT_ID,
    orderid: orderNumber,
    amount: String(amount),
    currency: 'EUR',
    payment: 'card',
    accepturl: `${frontend}/checkout?payment=return&order=${encodeURIComponent(orderNumber)}&token=${encodeURIComponent(returnToken)}`,
    cancelurl: `${frontend}/checkout?payment=cancelled&order=${encodeURIComponent(orderNumber)}&token=${encodeURIComponent(returnToken)}`,
    callbackurl: `${process.env.API_PUBLIC_URL.replace(/\/$/, '')}/api/orders/paysera/callback`,
    version: '1.8',
    p_firstname: customer.name.split(/\s+/)[0] || '',
    p_lastname: customer.name.split(/\s+/).slice(1).join(' '),
    p_email: customer.email || '',
    p_city: customer.city,
    lang: 'ENG'
  })
  if (process.env.PAYSERA_TEST_MODE === 'true') params.set('test', '1')
  const data = Buffer.from(params.toString()).toString('base64').replace(/\//g, '_').replace(/\+/g, '-')
  const sign = createHash('md5').update(data + process.env.PAYSERA_CLIENT_SECRET).digest('hex')
  return `https://www.paysera.com/pay/?${new URLSearchParams({ data, sign })}`
}

export function parsePayseraCallback(query) {
  const data = String(query.data || '')
  const receivedSign = String(query.ss1 || '')
  if (!payseraEnabled() || !data || !receivedSign) return null
  const expectedSign = createHash('md5').update(data + process.env.PAYSERA_CLIENT_SECRET).digest('hex')
  const expected = Buffer.from(expectedSign, 'hex'), received = Buffer.from(receivedSign, 'hex')
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null
  try {
    const decoded = Buffer.from(data.replace(/_/g, '/').replace(/-/g, '+'), 'base64').toString('utf8')
    const params = new URLSearchParams(decoded)
    const callback = Object.fromEntries(params.entries())
    if (callback.projectid !== process.env.PAYSERA_CLIENT_ID) return null
    return callback
  } catch { return null }
}
