-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "isShoes" BOOLEAN NOT NULL DEFAULT false;

-- The existing shoe category
UPDATE "Category" SET "isShoes" = true WHERE "name" ILIKE '%кросівк%';
