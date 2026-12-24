
const API_BASE =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === 'localhost'
    ? 'http://localhost:4000/api'
    : '/api')

export const TOKEN_KEYS = {
  customer: 'royal-customer-token',
  admin: 'royal-token'
}

export async function api(path, options = {}) {
  const tokenKey = path.startsWith('/admin') ? TOKEN_KEYS.admin : TOKEN_KEYS.customer
  const token = localStorage.getItem(tokenKey)

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`)
    error.status = response.status

    const expiredAdminSession = /authentication required|session|jwt|invalid token|invalid signature/i.test(data.error || '')
    if (response.status === 401 && path.startsWith('/admin') && path !== '/admin/login' && expiredAdminSession) {
      window.dispatchEvent(new Event('royal-admin-session-expired'))
    }

    throw error
  }

  return data
}

export function toStoreProduct(product) {
  const priceInCents =
    product.discountPrice ?? product.regularPrice

  return {
    // ID reale i produktit nga databaza MySQL
    id: product.id,
    databaseId: product.id,

    // SKU dhe slug ruhen veçmas
    sku: product.sku,
    slug: product.slug,

    name: product.name,

    category:
      product.category?.name ||
      product.category ||
      '',
    categorySlug: product.categorySlug || product.category?.slug || '',

    price:
      priceInCents != null
        ? priceInCents / 100
        : Number(product.price || 0),

    compareAt:
      product.discountPrice != null
        ? product.regularPrice / 100
        : product.compareAt ?? null,

    material: product.material || '',
    purity: product.purity || '',
    weightGrams: product.weightGrams ?? null,

    image:
      product.images?.[0]?.url ||
      product.image ||
      '',

    images:
      product.images?.map(image => image.url) || [],

    description: product.description || '',

    stock: product.stock ?? 0,

    featured: Boolean(product.featured),
    newArrival: Boolean(product.newArrival),
    bestSeller: Boolean(product.bestSeller),
    createdAt: product.createdAt || null,

    badge: product.discountPrice != null && product.discountPrice < product.regularPrice
      ? 'Ofertë'
      : product.newArrival
      ? 'E re'
      : product.bestSeller
        ? 'Bestseller'
        : undefined
  }
}
