import { createPublicKey, verify as verifySignature } from 'node:crypto'

const providers = {
  google: { issuer: ['accounts.google.com', 'https://accounts.google.com'], keysUrl: 'https://www.googleapis.com/oauth2/v3/certs', audience: () => process.env.GOOGLE_CLIENT_ID },
  apple: { issuer: ['https://appleid.apple.com'], keysUrl: 'https://appleid.apple.com/auth/keys', audience: () => process.env.APPLE_CLIENT_ID }
}
const keyCache = new Map()

async function getSigningKey(provider, keyId) {
  const config = providers[provider]
  const cached = keyCache.get(provider)
  if (cached?.expiresAt > Date.now() && cached.keys.has(keyId)) return cached.keys.get(keyId)
  let response
  try { response = await fetch(config.keysUrl, { signal: AbortSignal.timeout(8000) }) }
  catch { const error = new Error('Identity provider is temporarily unavailable.'); error.status = 503; throw error }
  if (!response.ok) throw new Error('Could not retrieve identity provider signing keys.')
  const body = await response.json()
  const maxAge = Number(response.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1] || 3600)
  const keys = new Map((body.keys || []).map(key => [key.kid, key]))
  keyCache.set(provider, { keys, expiresAt: Date.now() + Math.min(maxAge, 86400) * 1000 })
  return keys.get(keyId)
}

export async function verifySocialIdentity(provider, idToken, expectedNonce) {
  const config = providers[provider]
  const audience = config?.audience()
  if (!config || !audience) {
    const error = new Error(`${provider} sign-in is not configured.`)
    error.status = 503
    throw error
  }
  const parts = idToken.split('.')
  if (parts.length !== 3) throw invalidToken()
  let header, claims
  try {
    header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'))
    claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'))
  } catch { throw invalidToken() }
  if (header.alg !== 'RS256' || typeof header.kid !== 'string') throw invalidToken()
  const jwk = await getSigningKey(provider, header.kid)
  if (!jwk) throw invalidToken()
  const key = createPublicKey({ key: jwk, format: 'jwk' })
  const signature = Buffer.from(parts[2], 'base64url')
  if (!verifySignature('RSA-SHA256', Buffer.from(`${parts[0]}.${parts[1]}`), key, signature)) throw invalidToken()
  const validAudience = Array.isArray(claims.aud) ? claims.aud.includes(audience) : claims.aud === audience
  const verifiedEmail = claims.email_verified === true || claims.email_verified === 'true'
  const expiration = Number(claims.exp)
  if (!validAudience || !config.issuer.includes(claims.iss) || !Number.isFinite(expiration) || expiration <= Date.now() / 1000 || typeof claims.sub !== 'string' || !claims.sub || !verifiedEmail || typeof claims.email !== 'string' || !claims.email || !expectedNonce || claims.nonce !== expectedNonce) throw invalidToken()
  if (claims.nbf != null && Number(claims.nbf) > Date.now() / 1000) throw invalidToken()
  return claims
}

function invalidToken() {
  const error = new Error('Identity verification failed. Please try signing in again.')
  error.status = 401
  return error
}
