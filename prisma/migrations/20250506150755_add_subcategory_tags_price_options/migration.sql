/*
  Warnings:

  - You are about to drop the column `price` on the `Item` table. All the data in the column will be lost.
  - Added the required column `fullPrice` to the `Item` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "CartItem" ADD COLUMN     "isHalfPortion" BOOLEAN NOT NULL DEFAULT false;

-- Add new columns to Item table first
ALTER TABLE "Item" 
ADD COLUMN "fullPrice" DECIMAL(10,2),
ADD COLUMN "halfPrice" DECIMAL(10,2),
ADD COLUMN "subcategory" TEXT DEFAULT '',
ADD COLUMN "tags" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Copy price data to fullPrice
UPDATE "Item" SET "fullPrice" = "price";

-- Now set fullPrice as NOT NULL after data is copied
ALTER TABLE "Item" ALTER COLUMN "fullPrice" SET NOT NULL;

-- Then drop the old price column
ALTER TABLE "Item" DROP COLUMN "price";

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "isHalfPortion" BOOLEAN NOT NULL DEFAULT false;
