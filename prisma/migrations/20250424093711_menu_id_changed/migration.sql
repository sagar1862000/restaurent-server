/*
  Warnings:

  - The primary key for the `Menu` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The `id` column on the `Menu` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `_MenuItems` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - Changed the type of `menuId` on the `Table` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `B` on the `_MenuItems` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "Table" DROP CONSTRAINT "Table_menuId_fkey";

-- DropForeignKey
ALTER TABLE "_MenuItems" DROP CONSTRAINT "_MenuItems_B_fkey";

-- AlterTable
ALTER TABLE "Menu" DROP CONSTRAINT "Menu_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL,
ADD CONSTRAINT "Menu_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Table" DROP COLUMN "menuId",
ADD COLUMN     "menuId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "_MenuItems" DROP CONSTRAINT "_MenuItems_AB_pkey",
DROP COLUMN "B",
ADD COLUMN     "B" INTEGER NOT NULL,
ADD CONSTRAINT "_MenuItems_AB_pkey" PRIMARY KEY ("A", "B");

-- CreateIndex
CREATE INDEX "_MenuItems_B_index" ON "_MenuItems"("B");

-- AddForeignKey
ALTER TABLE "Table" ADD CONSTRAINT "Table_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "Menu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MenuItems" ADD CONSTRAINT "_MenuItems_B_fkey" FOREIGN KEY ("B") REFERENCES "Menu"("id") ON DELETE CASCADE ON UPDATE CASCADE;
