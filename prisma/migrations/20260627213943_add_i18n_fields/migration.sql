-- AlterTable
ALTER TABLE `Material` ADD COLUMN `descriptionMk` TEXT NULL,
    ADD COLUMN `descriptionSq` TEXT NULL,
    ADD COLUMN `nameMk` VARCHAR(191) NULL,
    ADD COLUMN `nameSq` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `MaterialCategory` ADD COLUMN `nameMk` VARCHAR(191) NULL,
    ADD COLUMN `nameSq` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `Project` ADD COLUMN `descriptionMk` TEXT NULL,
    ADD COLUMN `descriptionSq` TEXT NULL,
    ADD COLUMN `titleMk` VARCHAR(191) NULL,
    ADD COLUMN `titleSq` VARCHAR(191) NULL;
