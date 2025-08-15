/*
  Warnings:

  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterTable
ALTER TABLE `Page` MODIFY `author` VARCHAR(191) NULL,
    MODIFY `isPublic` BOOLEAN NOT NULL DEFAULT true;

-- DropTable
DROP TABLE `User`;
