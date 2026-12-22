
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback
} from 'react'

import { api, toStoreProduct } from '../lib/api'

const StoreContext = createContext(null)

const cartLineKey = item =>
  item.cartKey ||
  `${item.id}:${JSON.stringify(item.configuration || null)}`

const readSaved = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])

  const [wishlist, setWishlist] = useState(() => {
    const saved = readSaved('royal-wishlist', [])
    return Array.isArray(saved) ? saved : []
  })

  const [productsLoaded, setProductsLoaded] = useState(false)
  const [productsError, setProductsError] = useState('')

  const loadProducts = useCallback(async signal => {
    setProductsLoaded(false)
    setProductsError('')

    try {
      const response = await api('/products', { signal })

      const remote = Array.isArray(response?.products)
        ? response.products
        : []

      const mapped = remote.map(toStoreProduct)

      setProducts(mapped)

      // Keep only cart products that exist in the database.
      const validProducts = new Map()

      for (const product of mapped) {
        for (const key of [product.id, product.sku, product.slug]) {
          if (key) {
            validProducts.set(String(key), product)
          }
        }
      }

      // Restore cart safely.
      const savedCart = readSaved('royal-cart', [])

      setCart(
        (Array.isArray(savedCart) ? savedCart : [])
          .filter(item => item && typeof item === 'object')
          .map(item => {
            const product =
              validProducts.get(String(item.id)) ||
              validProducts.get(String(item.sku || '')) ||
              validProducts.get(String(item.slug || ''))

            if (!product) return null

            return {
              ...product,
              configuration: item.configuration,
              cartKey: `${product.id}:${JSON.stringify(item.configuration || null)}`,
              quantity: Math.min(
                30,
                Number(item.quantity) || 0,
                Number(product.stock) || 0
              )
            }
          })
          .filter(Boolean)
          .filter(item => item.quantity > 0)
      )

      // Restore wishlist safely.
      setWishlist(oldWishlist =>
        (Array.isArray(oldWishlist) ? oldWishlist : [])
          .map(id => validProducts.get(String(id))?.id)
          .filter(Boolean)
      )

    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Failed to load products:', error)

        setProducts([])

        setProductsError(
          'Produktet nuk u ngarkuan nga databaza. Kontrollo lidhjen dhe provo përsëri.'
        )
      }
    } finally {
      if (!signal?.aborted) {
        setProductsLoaded(true)
      }
    }
  }, [])

  // Products are loaded directly from the database.
  useEffect(() => {
    localStorage.removeItem('royal-products')

    const controller = new AbortController()

    loadProducts(controller.signal)

    return () => controller.abort()
  }, [loadProducts])

  // Save cart.
  useEffect(() => {
    if (productsLoaded && !productsError) {
      localStorage.setItem('royal-cart', JSON.stringify(cart))
    }
  }, [cart, productsLoaded, productsError])

  // Save wishlist.
  useEffect(() => {
    localStorage.setItem(
      'royal-wishlist',
      JSON.stringify(wishlist)
    )
  }, [wishlist])

  // Add to cart.
  const addToCart = (product, quantity = 1, configuration) => {
    if (!product?.id) {
      console.error('Product is missing database ID:', product)
      return
    }

    setCart(oldCart => {
      const safeCart = Array.isArray(oldCart) ? oldCart : []

      const lineKey =
        `${product.id}:${JSON.stringify(configuration || null)}`

      const exists = safeCart.find(
        item => cartLineKey(item) === lineKey
      )

      const maxStock = Number(product.stock ?? 0)
      const maxQuantity = Math.min(maxStock, 30)

      if (maxQuantity <= 0) return safeCart

      if (exists) {
        return safeCart.map(item =>
          cartLineKey(item) === lineKey
            ? {
                ...item,
                quantity: Math.min(
                  maxQuantity,
                  Number(item.quantity || 0) + Number(quantity || 1)
                )
              }
            : item
        )
      }

      return [
        ...safeCart,
        {
          ...product,
          configuration,
          cartKey: lineKey,
          quantity: Math.min(
            maxQuantity,
            Math.max(1, Number(quantity) || 1)
          )
        }
      ]
    })
  }

  // Update quantity.
  const updateQuantity = (id, quantity) => {
    setCart(oldCart =>
      (Array.isArray(oldCart) ? oldCart : []).map(item => {
        if (cartLineKey(item) !== id) return item

        return {
          ...item,
          quantity: Math.min(
            30,
            Number(item.stock ?? 0),
            Math.max(1, Number(quantity))
          )
        }
      })
    )
  }

  // Remove from cart.
  const removeFromCart = id => {
    setCart(oldCart =>
      (Array.isArray(oldCart) ? oldCart : [])
        .filter(item => cartLineKey(item) !== id)
    )
  }

  const clearCart = () => setCart([])

  // Toggle wishlist.
  const toggleWishlist = id => {
    setWishlist(old => {
      const safeWishlist = Array.isArray(old) ? old : []

      return safeWishlist.includes(id)
        ? safeWishlist.filter(item => item !== id)
        : [...safeWishlist, id]
    })
  }

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  )

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  const shipping =
    subtotal === 0 || subtotal >= 100
      ? 0
      : 4

  const value = useMemo(
    () => ({
      products,
      productsLoaded,
      productsError,
      cart,
      wishlist,
      cartCount,
      subtotal,
      shipping,
      total: subtotal + shipping,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      reloadProducts: loadProducts
    }),
    [
      products,
      productsLoaded,
      productsError,
      cart,
      wishlist,
      cartCount,
      subtotal,
      shipping,
      loadProducts
    ]
  )

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  )
}

export const useStore = () => useContext(StoreContext)
