import { z } from 'zod'

const email = z.string().trim().email().max(191).transform(value => value.toLowerCase())

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email,
  password: z.string().min(10).max(128),
  phone: z.string().trim().max(30).optional()
})

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(128)
})

export const forgotPasswordSchema = z.object({ email })
export const adminPasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(12).max(128)
})
export const resetPasswordSchema = z.object({
  token: z.string().min(32).max(256),
  password: z.string().min(10).max(128)
})

export const socialAuthSchema = z.object({
  provider: z.enum(['google', 'apple']),
  idToken: z.string().min(1).max(8192),
  nonce: z.string().min(16).max(256),
  name: z.string().trim().min(1).max(100).optional()
})

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email,
  message: z.string().trim().min(1).max(5000)
})

export const newsletterSchema = z.object({ email })

export const productConfigurationSchema = z.object({
  chainLength: z.enum(['40 cm', '45 cm', '50 cm', '60 cm']),
  material: z.enum(['Argjend 925', 'I veshur me ar']),
  pendant: z.enum(['Pa varëse', 'Zemër', 'Yll', 'Inicial']),
  designNote: z.string().trim().max(280).optional(),
  designReference: z.union([z.literal(''), z.string().url().max(2048)]).optional()
})

export const orderSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email,
  phone: z.string().trim().min(5).max(30),
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().min(4).max(250),
  note: z.string().trim().max(1000).optional(),
  paymentMethod: z.enum(['cod', 'bank_transfer', 'paysera']),
  items: z.array(z.object({
    productId: z.string().trim().min(1).max(191),
    quantity: z.number().int().min(1).max(30),
    variantId: z.string().trim().min(1).max(191).optional(),
    configuration: productConfigurationSchema.optional()
  })).min(1).max(50)
})

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(191),
  slug: z.string().trim().min(1).max(191).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional()
})

const productFields = {
  sku: z.string().trim().min(1).max(191),
  slug: z.string().trim().min(1).max(191).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(1).max(191),
  description: z.string().max(60000),
  categoryId: z.string().trim().min(1).max(191),
  material: z.string().max(191).nullable().optional(),
  purity: z.string().max(191).nullable().optional(),
  weightGrams: z.number().finite().nonnegative().max(100000).nullable().optional(),
  color: z.string().max(191).nullable().optional(),
  regularPrice: z.number().int().nonnegative().max(2147483647),
  discountPrice: z.number().int().nonnegative().max(2147483647).nullable().optional(),
  stock: z.number().int().nonnegative().max(2147483647),
  minStock: z.number().int().nonnegative().max(2147483647).optional(),
  featured: z.boolean().optional(),
  newArrival: z.boolean().optional(),
  bestSeller: z.boolean().optional(),
  active: z.boolean().optional(),
  images: z.array(z.object({
    url: z.string().trim().min(1).max(191),
    alt: z.string().trim().max(191).nullable().optional()
  })).max(20).optional()
}

function validateProductPrices(product, context) {
  if (product.discountPrice != null && product.regularPrice != null && product.discountPrice >= product.regularPrice) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['discountPrice'], message: 'Discount price must be lower than the regular price.' })
  }
}

export const productCreateSchema = z.object(productFields).superRefine(validateProductPrices)
export const productUpdateSchema = z.object(productFields).partial()
  .refine(product => Object.keys(product).length > 0, 'At least one product field is required.')

export const paymentConfirmationSchema = z.object({ status: z.literal('PAID') })
export const blogPostSchema = z.object({
  title: z.string().trim().min(2).max(191),
  slug: z.string().trim().min(1).max(191).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  excerpt: z.string().trim().min(1).max(10000),
  content: z.string().trim().min(1).max(30000),
  imageUrl: z.union([z.literal(''), z.string().url().max(191)]).optional(),
  published: z.boolean()
})
export const blogPostUpdateSchema = z.object({
  title: blogPostSchema.shape.title.optional(),
  slug: blogPostSchema.shape.slug.optional(),
  excerpt: blogPostSchema.shape.excerpt.optional(),
  content: blogPostSchema.shape.content.optional(),
  imageUrl: blogPostSchema.shape.imageUrl,
  published: blogPostSchema.shape.published.optional()
}).refine(post => Object.keys(post).length > 0, 'At least one blog post field is required.')

export const newsletterCampaignSchema = z.object({
  subject: z.string().trim().min(3).max(140),
  message: z.string().trim().min(10).max(4000),
  buttonLabel: z.string().trim().min(1).max(60),
  link: z.string().url().max(2048).refine(value => ['http:', 'https:'].includes(new URL(value).protocol))
})

export const storeSettingsSchema = z.object({
  businessName: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(191),
  phone: z.string().trim().max(40),
  address: z.string().trim().max(250),
  taxId: z.string().trim().max(80),
  currency: z.literal('EUR')
})

export function parse(schema, input) {
  const result = schema.safeParse(input)
  if (!result.success) {
    const error = new Error(result.error.issues[0]?.message || 'Invalid input')
    error.status = 400
    throw error
  }
  return result.data
}
