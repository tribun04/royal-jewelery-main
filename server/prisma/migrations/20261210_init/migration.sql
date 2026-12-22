-- CreateTable
CREATE TABLE "AdminUser" (
    "id" VARCHAR(191) NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "passwordHash" VARCHAR(191) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- CreateTable
CREATE TABLE "Customer" (
    "id" VARCHAR(191) NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "passwordHash" VARCHAR(191) NOT NULL,
    "name" VARCHAR(191) NOT NULL,
    "phone" VARCHAR(191) NULL,
    "verifiedAt" TIMESTAMP(3) NULL,
    "blockedAt" TIMESTAMP(3) NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Customer_email_key" ON "Customer"("email");

-- CreateTable
CREATE TABLE "OAuthIdentity" (
    "id" VARCHAR(191) NOT NULL,
    "customerId" VARCHAR(191) NOT NULL,
    "provider" VARCHAR(191) NOT NULL,
    "subject" VARCHAR(191) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OAuthIdentity_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "OAuthIdentity_customerId_idx" ON "OAuthIdentity"("customerId");
CREATE UNIQUE INDEX "OAuthIdentity_provider_subject_key" ON "OAuthIdentity"("provider", "subject");

-- CreateTable
CREATE TABLE "Address" (
    "id" VARCHAR(191) NOT NULL,
    "customerId" VARCHAR(191) NOT NULL,
    "name" VARCHAR(191) NOT NULL,
    "phone" VARCHAR(191) NOT NULL,
    "country" VARCHAR(191) NOT NULL DEFAULT 'Kosovo',
    "city" VARCHAR(191) NOT NULL,
    "line1" VARCHAR(191) NOT NULL,
    "line2" VARCHAR(191) NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Address_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Address_customerId_idx" ON "Address"("customerId");

-- CreateTable
CREATE TABLE "Category" (
    "id" VARCHAR(191) NOT NULL,
    "name" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");
-- CreateTable
CREATE TABLE "Product" (
    "id" VARCHAR(191) NOT NULL,
    "sku" VARCHAR(191) NOT NULL,
    "barcode" VARCHAR(191) NULL,
    "slug" VARCHAR(191) NOT NULL,
    "name" VARCHAR(191) NOT NULL,
    "description" VARCHAR(191) NOT NULL,
    "categoryId" VARCHAR(191) NOT NULL,
    "material" VARCHAR(191) NULL,
    "purity" VARCHAR(191) NULL,
    "weightGrams" DOUBLE PRECISION NULL,
    "color" VARCHAR(191) NULL,
    "regularPrice" INTEGER NOT NULL,
    "discountPrice" INTEGER NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "minStock" INTEGER NOT NULL DEFAULT 1,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "newArrival" BOOLEAN NOT NULL DEFAULT false,
    "bestSeller" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "seoTitle" VARCHAR(191) NULL,
    "seoDescription" VARCHAR(191) NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");
CREATE UNIQUE INDEX "Product_barcode_key" ON "Product"("barcode");
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE INDEX "Product_categoryId_active_idx" ON "Product"("categoryId", "active");
CREATE INDEX "Product_createdAt_idx" ON "Product"("createdAt");

-- CreateTable
CREATE TABLE "ProductImage" (
    "id" VARCHAR(191) NOT NULL,
    "productId" VARCHAR(191) NOT NULL,
    "url" VARCHAR(191) NOT NULL,
    "alt" VARCHAR(191) NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductVariant" (
    "id" VARCHAR(191) NOT NULL,
    "productId" VARCHAR(191) NOT NULL,
    "name" VARCHAR(191) NOT NULL,
    "value" VARCHAR(191) NOT NULL,
    "sku" VARCHAR(191) NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ProductVariant_sku_key" ON "ProductVariant"("sku");
CREATE INDEX "ProductVariant_productId_idx" ON "ProductVariant"("productId");

-- CreateTable
CREATE TABLE "InventoryMovement" (
    "id" VARCHAR(191) NOT NULL,
    "productId" VARCHAR(191) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "reason" VARCHAR(191) NOT NULL,
    "orderId" VARCHAR(191) NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InventoryMovement_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "InventoryMovement_productId_createdAt_idx" ON "InventoryMovement"("productId", "createdAt");
CREATE INDEX "InventoryMovement_orderId_reason_idx" ON "InventoryMovement"("orderId", "reason");

-- CreateTable
CREATE TABLE "Cart" (
    "id" VARCHAR(191) NOT NULL,
    "customerId" VARCHAR(191) NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Cart_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Cart_customerId_key" ON "Cart"("customerId");

-- CreateTable
CREATE TABLE "CartItem" (
    "id" VARCHAR(191) NOT NULL,
    "cartId" VARCHAR(191) NOT NULL,
    "productId" VARCHAR(191) NOT NULL,
    "variantId" VARCHAR(191) NULL,
    "quantity" INTEGER NOT NULL,
    CONSTRAINT "CartItem_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "CartItem_cartId_productId_variantId_key" ON "CartItem"("cartId", "productId", "variantId");
-- CreateTable
CREATE TABLE "Order" (
    "id" VARCHAR(191) NOT NULL,
    "orderNumber" VARCHAR(191) NOT NULL,
    "customerId" VARCHAR(191) NULL,
    "status" VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    "paymentStatus" VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    "subtotal" INTEGER NOT NULL,
    "shipping" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "currency" VARCHAR(191) NOT NULL DEFAULT 'EUR',
    "customerName" VARCHAR(191) NOT NULL,
    "email" VARCHAR(191) NULL,
    "phone" VARCHAR(191) NOT NULL,
    "city" VARCHAR(191) NOT NULL,
    "address" VARCHAR(191) NOT NULL,
    "note" VARCHAR(191) NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");
CREATE INDEX "Order_customerId_createdAt_idx" ON "Order"("customerId", "createdAt");
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" VARCHAR(191) NOT NULL,
    "orderId" VARCHAR(191) NOT NULL,
    "productId" VARCHAR(191) NOT NULL,
    "variantId" VARCHAR(191) NULL,
    "name" VARCHAR(191) NOT NULL,
    "sku" VARCHAR(191) NOT NULL,
    "unitPrice" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "variant" VARCHAR(191) NULL,
    "configuration" VARCHAR(191) NULL,
    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlogPost" (
    "id" VARCHAR(191) NOT NULL,
    "title" VARCHAR(191) NOT NULL,
    "slug" VARCHAR(191) NOT NULL,
    "excerpt" VARCHAR(191) NOT NULL,
    "content" VARCHAR(191) NOT NULL,
    "imageUrl" VARCHAR(191) NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "seoTitle" VARCHAR(191) NULL,
    "metaDescription" VARCHAR(191) NULL,
    "focusKeyword" VARCHAR(191) NULL,
    "canonicalUrl" VARCHAR(191) NULL,
    "imageAlt" VARCHAR(191) NULL,
    "authorName" VARCHAR(191) NULL,
    "category" VARCHAR(191) NULL,
    "tags" VARCHAR(191) NULL,
    "language" VARCHAR(191) NOT NULL DEFAULT 'sq',
    "publishedAt" TIMESTAMP(3) NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "BlogPost_slug_key" ON "BlogPost"("slug");
CREATE INDEX "BlogPost_published_createdAt_idx" ON "BlogPost"("published", "createdAt");
CREATE INDEX "BlogPost_language_published_idx" ON "BlogPost"("language", "published");
-- CreateTable
CREATE TABLE "Payment" (
    "id" VARCHAR(191) NOT NULL,
    "orderId" VARCHAR(191) NOT NULL,
    "provider" VARCHAR(191) NOT NULL,
    "providerReference" VARCHAR(191) NULL,
    "status" VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    "amount" INTEGER NOT NULL,
    "idempotencyKey" VARCHAR(191) NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Payment_orderId_key" ON "Payment"("orderId");
CREATE UNIQUE INDEX "Payment_providerReference_key" ON "Payment"("providerReference");
CREATE UNIQUE INDEX "Payment_idempotencyKey_key" ON "Payment"("idempotencyKey");

-- CreateTable
CREATE TABLE "Coupon" (
    "id" VARCHAR(191) NOT NULL,
    "code" VARCHAR(191) NOT NULL,
    "percentOff" INTEGER NULL,
    "amountOff" INTEGER NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "expiresAt" TIMESTAMP(3) NULL,
    CONSTRAINT "Coupon_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Coupon_code_key" ON "Coupon"("code");

-- CreateTable
CREATE TABLE "Shipment" (
    "id" VARCHAR(191) NOT NULL,
    "orderId" VARCHAR(191) NOT NULL,
    "method" VARCHAR(191) NOT NULL,
    "courier" VARCHAR(191) NULL,
    "trackingNumber" VARCHAR(191) NULL,
    "locationLatitude" DOUBLE PRECISION NULL,
    "locationLongitude" DOUBLE PRECISION NULL,
    "locationLabel" VARCHAR(191) NULL,
    "locationUpdatedAt" TIMESTAMP(3) NULL,
    "status" VARCHAR(191) NOT NULL DEFAULT 'pending',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Shipment_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Shipment_orderId_key" ON "Shipment"("orderId");

-- CreateTable
CREATE TABLE "Review" (
    "id" VARCHAR(191) NOT NULL,
    "productId" VARCHAR(191) NOT NULL,
    "customerId" VARCHAR(191) NOT NULL,
    "rating" INTEGER NOT NULL,
    "text" VARCHAR(191) NOT NULL,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Review_productId_approved_idx" ON "Review"("productId", "approved");

-- CreateTable
CREATE TABLE "Wishlist" (
    "id" VARCHAR(191) NOT NULL,
    "customerId" VARCHAR(191) NOT NULL,
    CONSTRAINT "Wishlist_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Wishlist_customerId_key" ON "Wishlist"("customerId");

-- CreateTable
CREATE TABLE "WishlistItem" (
    "id" VARCHAR(191) NOT NULL,
    "wishlistId" VARCHAR(191) NOT NULL,
    "productId" VARCHAR(191) NOT NULL,
    CONSTRAINT "WishlistItem_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "WishlistItem_wishlistId_productId_key" ON "WishlistItem"("wishlistId", "productId");

-- CreateTable
CREATE TABLE "Notification" (
    "id" VARCHAR(191) NOT NULL,
    "customerId" VARCHAR(191) NULL,
    "email" VARCHAR(191) NULL,
    "type" VARCHAR(191) NOT NULL,
    "status" VARCHAR(191) NOT NULL DEFAULT 'queued',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StoreSetting" (
    "key" VARCHAR(191) NOT NULL,
    "value" VARCHAR(191) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StoreSetting_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "ContactMessage" (
    "id" VARCHAR(191) NOT NULL,
    "name" VARCHAR(191) NOT NULL,
    "email" VARCHAR(191) NOT NULL,
    "message" VARCHAR(191) NOT NULL,
    "status" VARCHAR(191) NOT NULL DEFAULT 'new',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ContactMessage_status_createdAt_idx" ON "ContactMessage"("status", "createdAt");

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" VARCHAR(191) NOT NULL,
    "adminId" VARCHAR(191) NULL,
    "action" VARCHAR(191) NOT NULL,
    "entity" VARCHAR(191) NOT NULL,
    "entityId" VARCHAR(191) NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateTable
CREATE TABLE "PasswordResetToken" (
    "id" VARCHAR(191) NOT NULL,
    "customerId" VARCHAR(191) NOT NULL,
    "tokenHash" VARCHAR(191) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3) NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");
CREATE INDEX "PasswordResetToken_customerId_idx" ON "PasswordResetToken"("customerId");
CREATE INDEX "PasswordResetToken_expiresAt_idx" ON "PasswordResetToken"("expiresAt");
-- AddForeignKey
ALTER TABLE "OAuthIdentity" ADD CONSTRAINT "OAuthIdentity_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Address" ADD CONSTRAINT "Address_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ProductImage" ADD CONSTRAINT "ProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InventoryMovement" ADD CONSTRAINT "InventoryMovement_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CartItem" ADD CONSTRAINT "CartItem_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Order" ADD CONSTRAINT "Order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Shipment" ADD CONSTRAINT "Shipment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Wishlist" ADD CONSTRAINT "Wishlist_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WishlistItem" ADD CONSTRAINT "WishlistItem_wishlistId_fkey" FOREIGN KEY ("wishlistId") REFERENCES "Wishlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;
