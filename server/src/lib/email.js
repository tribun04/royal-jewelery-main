import tls from 'node:tls'
import jwt from 'jsonwebtoken'

const smtpConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD)

export function emailConfigured() {
  const providerConfigured = smtpConfigured() || Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)
  return Boolean(providerConfigured && process.env.FRONTEND_URL && process.env.JWT_SECRET)
}

export function emailConfiguration() {
  const gmail = smtpConfigured() && (process.env.SMTP_HOST || '').toLowerCase() === 'smtp.gmail.com'
  const configured = emailConfigured()
  return {
    configured,
    provider: configured ? (gmail ? 'Gmail SMTP' : smtpConfigured() ? 'SMTP' : 'Resend') : 'Not configured',
    from: process.env.EMAIL_FROM || (smtpConfigured() ? process.env.SMTP_USER : '')
  }
}

export function unsubscribeUrl(email) {
  const token = jwt.sign({ email, purpose: 'newsletter-unsubscribe' }, process.env.JWT_SECRET, { expiresIn: '365d', issuer: 'royal-jewelry' })
  const frontend = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',')[0].trim().replace(/\/$/, '')
  return `${frontend}/unsubscribe?token=${encodeURIComponent(token)}`
}

function readSmtpResponse(socket) {
  return new Promise((resolve, reject) => {
    let buffer = ''
    const lines = []
    const cleanup = () => { socket.off('data', onData); socket.off('error', onError) }
    const onError = error => { cleanup(); reject(error) }
    const onData = chunk => {
      buffer += chunk.toString('utf8')
      const parts = buffer.split('\r\n')
      buffer = parts.pop() || ''
      for (const line of parts) {
        if (!line) continue
        lines.push(line)
        if (/^\d{3} /.test(line)) { cleanup(); resolve({ code: Number(line.slice(0, 3)), text: lines.join('\n') }); return }
      }
    }
    socket.on('data', onData)
    socket.on('error', onError)
  })
}

async function smtpCommand(socket, command, accepted) {
  socket.write(`${command}\r\n`)
  const response = await readSmtpResponse(socket)
  if (!accepted.includes(response.code)) throw new Error(`Gmail SMTP rejected the request (${response.code}): ${response.text.slice(0, 300)}`)
  return response
}

function parseMailbox(value) {
  const match = String(value || '').match(/<([^<>]+)>/)
  const address = (match?.[1] || value || '').trim()
  if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(address)) throw new Error('A valid email address is required for the Gmail sender.')
  return { address, displayName: match ? String(value).replace(match[0], '').trim().replace(/^"|"$/g, '') : '' }
}

function encodeHeader(value) {
  const clean = String(value || '').replace(/[\r\n]/g, ' ').trim()
  return /[^\x20-\x7E]/.test(clean) ? `=?UTF-8?B?${Buffer.from(clean, 'utf8').toString('base64')}?=` : clean
}

async function sendSmtp({ to, subject, html }) {
  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT || 465)
  if (port !== 465) throw new Error('Gmail SMTP is configured for secure port 465. Set SMTP_PORT=465.')
  const sender = parseMailbox(process.env.EMAIL_FROM || process.env.SMTP_USER)
  const recipients = (Array.isArray(to) ? to : [to]).map(value => String(value).trim())
  if (!recipients.length || recipients.some(address => !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(address))) throw new Error('A valid recipient email address is required.')
  const socket = tls.connect({ host, port, servername: host })
  socket.setTimeout(30000, () => socket.destroy(new Error('Gmail SMTP timed out.')))
  try {
    const greeting = readSmtpResponse(socket)
    await new Promise((resolve, reject) => { socket.once('secureConnect', resolve); socket.once('error', reject) })
    const banner = await greeting
    if (banner.code !== 220) throw new Error(`Gmail SMTP unavailable (${banner.code}).`)
    await smtpCommand(socket, `EHLO ${process.env.SMTP_HELO || 'royal-jewelry.local'}`, [250])
    await smtpCommand(socket, 'AUTH LOGIN', [334])
    await smtpCommand(socket, Buffer.from(process.env.SMTP_USER).toString('base64'), [334])
    await smtpCommand(socket, Buffer.from(process.env.SMTP_PASSWORD.replace(/\s/g, '')).toString('base64'), [235])
    await smtpCommand(socket, `MAIL FROM:<${sender.address}>`, [250])
    for (const recipient of recipients) await smtpCommand(socket, `RCPT TO:<${recipient}>`, [250, 251])
    await smtpCommand(socket, 'DATA', [354])
    const fromHeader = sender.displayName ? `${encodeHeader(sender.displayName)} <${sender.address}>` : sender.address
    const encodedSubject = encodeHeader(subject)
    const encodedHtml = Buffer.from(String(html), 'utf8').toString('base64').match(/.{1,76}/g)?.join('\r\n') || ''
    socket.write(`From: ${fromHeader}\r\nTo: ${recipients.join(', ')}\r\nSubject: ${encodedSubject}\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${encodedHtml}\r\n.\r\n`)
    const delivered = await readSmtpResponse(socket)
    if (delivered.code !== 250) throw new Error(`Gmail SMTP could not send the message (${delivered.code}).`)
    await smtpCommand(socket, 'QUIT', [221])
    return true
  } catch (error) {
    if (!error.status) error.status = 503
    throw error
  } finally {
    socket.end()
  }
}

export async function sendEmail({ to, subject, html }) {
  if (!emailConfigured()) return false
  if (smtpConfigured()) return sendSmtp({ to, subject, html })
  let response
  try {
    response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, html }),
      signal: AbortSignal.timeout(15000)
    })
  } catch (error) {
    error.status = 503
    throw error
  }
  if (!response.ok) {
    const detail = await response.text()
    const error = new Error(`Email provider rejected the message (${response.status}).`)
    error.status = response.status >= 500 ? 503 : 502
    error.providerDetail = detail.slice(0, 500)
    throw error
  }
  return true
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
}
