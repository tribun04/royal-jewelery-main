import { Router } from 'express'

export function productRouter(prisma) {
  const router = Router()
  const present = product => ({ ...product, price: (product.discountPrice ?? product.regularPrice) / 100, compareAt: product.discountPrice ? product.regularPrice / 100 : null, image: product.images?.[0]?.url || '', categorySlug: product.category?.slug || '', category: product.category?.name || '' })
  router.get('/', async (req, res, next) => {
    try {
      const { category, search, featured, newArrival, bestSeller } = req.query
      const products = await prisma.product.findMany({
        where: { active: true, ...(category ? { category: { slug: String(category) } } : {}), ...(search ? { name: { contains: String(search) } } : {}), ...(featured === 'true' ? { featured: true } : {}), ...(newArrival === 'true' ? { newArrival: true } : {}), ...(bestSeller === 'true' ? { bestSeller: true } : {}) },
        include: { category: true, images: { orderBy: { position: 'asc' } }, variants: true },
        orderBy: { createdAt: 'desc' }, take: 100
      })
      res.json({ products: products.map(present) })
    } catch (error) { next(error) }
  })
  router.get('/:slug', async (req, res, next) => {
    try {
      const product = await prisma.product.findFirst({ where: { OR: [{ id: req.params.slug }, { slug: req.params.slug }], active: true }, include: { category: true, images: { orderBy: { position: 'asc' } }, variants: true } })
      if (!product) return res.status(404).json({ error: 'Product not found' })
      res.json({ product: present(product) })
    } catch (error) { next(error) }
  })
  return router
}
