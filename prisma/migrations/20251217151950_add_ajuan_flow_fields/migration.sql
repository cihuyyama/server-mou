-- AlterTable
ALTER TABLE `kerjasama` ADD COLUMN `completed_at` DATETIME(3) NULL,
    ADD COLUMN `pengaju_role` VARCHAR(191) NULL,
    ADD COLUMN `pengaju_user_id` VARCHAR(191) NULL,
    ADD COLUMN `resubmitted_at` DATETIME(3) NULL,
    ADD COLUMN `return_to_status` VARCHAR(191) NULL,
    ADD COLUMN `revision_requested_by` VARCHAR(191) NULL,
    ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'DRAFT',
    ADD COLUMN `submitted_at` DATETIME(3) NULL;

-- CreateTable
CREATE TABLE `ajuan_reviews` (
    `id` VARCHAR(191) NOT NULL,
    `kerjasama_id` VARCHAR(191) NOT NULL,
    `stage_status` VARCHAR(191) NOT NULL,
    `actor_user_id` VARCHAR(191) NOT NULL,
    `actor_role` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `note` VARCHAR(191) NOT NULL,
    `attachment_url` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ajuan_reviews_kerjasama_id_created_at_idx`(`kerjasama_id`, `created_at` DESC),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ajuan_reviews` ADD CONSTRAINT `ajuan_reviews_kerjasama_id_fkey` FOREIGN KEY (`kerjasama_id`) REFERENCES `kerjasama`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
