import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(128),
  phone: z.string().trim().max(30).optional()
})
export const loginSchema = z.object({ email: z.string().trim().email().max(254), password: z.string().min(1).max(128) })
export const productConfigurationSchema = z.object({
  chainLength: z.enum(['40 cm', '45 cm', '50 cm', '60 cm']),
  material: z.enum(['Argjend 925', 'I veshur me ar']),
  pendant: z.enum(['Pa varëse', 'Zemër', 'Yll', 'Inicial']),
  designNote: z.string().trim().max(280).optional(),
  designReference: z.string().url().max(2048).optional()
})
export const orderSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(5).max(30),
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().min(4).max(250),
  note: z.string().trim().max(1000).optional(),
  paymentMethod: z.enum(['cod', 'bank_transfer', 'paysera']),
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(30), variantId: z.string().optional(), configuration: productConfigurationSchema.optional() })).min(1).max(50)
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
