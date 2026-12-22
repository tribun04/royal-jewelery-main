import 'dotenv/config'
import { PrismaClient } from '../generated/prisma/index.js'

const prisma = new PrismaClient()
const categories = [
  ['Unaza', 'rings'], ['Qafore', 'necklaces'], ['Varëse', 'pendants'],
  ['Byzylykë', 'bracelets'], ['Vathë', 'earrings']
]
const products = [
  ['RJ-001','unaze-solitare-aurelia','Unazë Solitare Aurelia','Unaza',129,159,'Argjend 925 · Zirkon','https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85','Bestseller'],
  ['RJ-002','qafore-luna-gold','Qafore Luna Gold','Qafore',89,null,'Çelik inox · Veshje ari','https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85','E re'],
  ['RJ-003','vath-perla','Vathë Pearl Drops','Vathë',74,null,'Argjend 925 · Perla','https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85',null],
  ['RJ-004','byzylyk-eclat','Byzylyk Éclat','Byzylykë',105,null,'Çelik inox · Veshje ari','https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85','Bestseller'],
  ['RJ-005','unaze-minimal-gold','Unazë Minimal Gold','Unaza',69,null,'Argjend 925 · Veshje ari','https://images.unsplash.com/photo-1603561596112-0a132b757442?auto=format&fit=crop&w=1000&q=85',null],
  ['RJ-006','varse-celeste','Varëse Celeste','Varëse',95,null,'Argjend 925','https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85','E re'],
  ['RJ-007','vath-golden-bloom','Vathë Golden Bloom','Vathë',82,null,'Çelik inox · Veshje ari','https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=1000&q=85',null],
  ['RJ-008','byzylyk-classic-line','Byzylyk Classic Line','Byzylykë',119,null,'Argjend 925','https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=1000&q=85',null],
  ['RJ-009','qafore-elise','Qafore Élise','Qafore',99,null,'Argjend 925 · Zirkon','https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1000&q=85',null],
  ['RJ-010','unaze-infinity','Unazë Infinity','Unaza',115,null,'Argjend 925','https://images.unsplash.com/photo-1599459183200-59c7687a0270?auto=format&fit=crop&w=1000&q=85',null],
  ['RJ-011','vath-mini-hoops','Vathë Mini Hoops','Vathë',59,null,'Çelik inox','https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1000&q=85',null],
  ['RJ-012','byzylyk-serenity','Byzylyk Serenity','Byzylykë',135,null,'Argjend 925 · Zirkon','https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85',null]
]

try {
  const categoryIds = new Map()
  for (const [name, slug] of categories) {
    const category = await prisma.category.upsert({ where: { slug }, update: { name }, create: { name, slug } })
    categoryIds.set(name, category.id)
  }
  for (const [sku, slug, name, category, price, discountPrice, material, image, badge] of products) {
    await prisma.product.upsert({
      where: { sku },
      update: { name, slug, regularPrice: price * 100, discountPrice: discountPrice ? discountPrice * 100 : null, material, active: true },
      create: {
        sku, slug, name, description: `${name}, e përzgjedhur me kujdes nga Royal Jewelry.`, categoryId: categoryIds.get(category),
        regularPrice: price * 100, discountPrice: discountPrice ? discountPrice * 100 : null, stock: 20, minStock: 3, material,
        featured: badge === 'Bestseller', bestSeller: badge === 'Bestseller', newArrival: badge === 'E re',
        images: { create: [{ url: image, alt: name }] }
      }
    })
  }
  console.log('Seeded Royal Jewelry categories and demo catalog')
} finally { await prisma.$disconnect() }
