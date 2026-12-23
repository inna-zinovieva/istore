-- CreateEnum
CREATE TYPE "Audience" AS ENUM ('MEN', 'WOMEN');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "audiences" "Audience"[] DEFAULT ARRAY['MEN', 'WOMEN']::"Audience"[];
