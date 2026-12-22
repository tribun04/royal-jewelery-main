import { PrismaClient } from './generated/prisma/index.js';

const db = new PrismaClient();

try {
  const products = await db.product.count();
  const admins = await db.adminUser.count();
  const customers = await db.customer.count();
  const orders = await db.order.count();

  console.log({ products, admins, customers, orders });
} catch (error) {
  console.error(error);
} finally {
  await db.$disconnect();
}

