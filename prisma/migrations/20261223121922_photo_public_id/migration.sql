-- AlterTable
ALTER TABLE "ProductImage" DROP COLUMN "alt",
ADD COLUMN     "publicId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "ProductImage_publicId_key" ON "ProductImage"("publicId");
