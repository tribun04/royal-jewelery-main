export function normalizeDesignReference(value) {
  const reference = String(value ?? '').trim()
  if (!reference) return ''
  if (reference.length > 2048) throw new Error('INVALID_DESIGN_REFERENCE')

  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(reference)
  const candidate = hasScheme || /^\/\//.test(reference)
    ? reference
    : `https://${reference}`

  let url
  try {
    url = new URL(candidate.startsWith('//') ? `https:${candidate}` : candidate)
  } catch {
    throw new Error('INVALID_DESIGN_REFERENCE')
  }

  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
    throw new Error('INVALID_DESIGN_REFERENCE')
  }

  return url.href
}

export function normalizeProductConfiguration(configuration = {}) {
  const normalized = {}

  for (const [key, rawValue] of Object.entries(configuration || {})) {
    let value = typeof rawValue === 'string' ? rawValue.trim() : rawValue
    if (key === 'designReference') value = normalizeDesignReference(value)
    if (value !== '' && value != null) normalized[key] = value
  }

  return normalized
}
