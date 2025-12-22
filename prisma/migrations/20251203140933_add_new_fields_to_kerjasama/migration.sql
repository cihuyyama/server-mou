-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `salt` VARCHAR(191) NOT NULL,
    `username` VARCHAR(191) NULL,
    `role_id` VARCHAR(191) NULL,
    `img_url` VARCHAR(191) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `units` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `category_id` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `created_by_id` VARCHAR(191) NULL,
    `is_unit` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roles` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `roles_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `permissions` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,

    UNIQUE INDEX `permissions_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `kerjasama` (
    `id` VARCHAR(191) NOT NULL,
    `unit_id` VARCHAR(191) NULL,
    `jenis` VARCHAR(191) NOT NULL,
    `nomor_dokumen` VARCHAR(191) NOT NULL,
    `judul` VARCHAR(191) NOT NULL,
    `tanggal_entry` DATETIME(3) NULL,
    `tanggal_mulai` DATETIME(3) NULL,
    `tanggal_berakhir` DATETIME(3) NULL,
    `telepon_pengaju` VARCHAR(191) NULL,
    `email_pengaju` VARCHAR(191) NULL,
    `jenis_mitra` VARCHAR(191) NULL,
    `lingkup` VARCHAR(191) NULL,
    `nama_institusi` VARCHAR(191) NULL,
    `alamat_provinsi` VARCHAR(191) NULL,
    `alamat_kota` VARCHAR(191) NULL,
    `alamat_negara` VARCHAR(191) NULL,
    `kontak_nama` VARCHAR(191) NULL,
    `kontak_jabatan` VARCHAR(191) NULL,
    `kontak_email` VARCHAR(191) NULL,
    `kontak_wa` VARCHAR(191) NULL,
    `kontak_website` VARCHAR(191) NULL,
    `durasi_kerjasama` INTEGER NULL,
    `persetujuan_dekan` BOOLEAN NULL DEFAULT false,
    `pdf_review_url` VARCHAR(191) NULL,
    `status_dokumen` VARCHAR(191) NULL DEFAULT 'Draft',
    `status_proses` VARCHAR(191) NULL,
    `status_persetujuan` VARCHAR(191) NULL,
    `catatan_status` VARCHAR(191) NULL,
    `lampiran_url` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `kerjasama_terkait` (
    `id` VARCHAR(191) NOT NULL,
    `asal_kerjasama_id` VARCHAR(191) NOT NULL,
    `tujuan_kerjasama_id` VARCHAR(191) NOT NULL,

    INDEX `kerjasama_terkait_asal_kerjasama_id_idx`(`asal_kerjasama_id`),
    INDEX `kerjasama_terkait_tujuan_kerjasama_id_idx`(`tujuan_kerjasama_id`),
    UNIQUE INDEX `kerjasama_terkait_asal_kerjasama_id_tujuan_kerjasama_id_key`(`asal_kerjasama_id`, `tujuan_kerjasama_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `dokumen_kerjasama` (
    `id` VARCHAR(191) NOT NULL,
    `kerjasama_id` VARCHAR(191) NOT NULL,
    `surat_permohonan_url` VARCHAR(191) NULL,
    `dokumen_surat_permohonan_id` VARCHAR(191) NULL,
    `proposal_url` VARCHAR(191) NULL,
    `dokumen_proposal_id` VARCHAR(191) NULL,
    `draf_ajuan_url` VARCHAR(191) NULL,
    `dokumen_draf_ajuan_id` VARCHAR(191) NULL,
    `uploaded_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `dokumen_kerjasama_kerjasama_id_key`(`kerjasama_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `File` (
    `id` VARCHAR(191) NOT NULL,
    `filename` VARCHAR(191) NOT NULL,
    `originalName` VARCHAR(191) NOT NULL,
    `path` VARCHAR(191) NOT NULL,
    `mimetype` VARCHAR(191) NOT NULL,
    `size` INTEGER NOT NULL,
    `extension` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    INDEX `File_filename_idx`(`filename`),
    INDEX `File_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `diskusi_kerjasama` (
    `id` VARCHAR(191) NOT NULL,
    `kerjasama_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `lampiran_file_id` VARCHAR(191) NULL,
    `message` VARCHAR(191) NOT NULL,
    `tipe_aksi` VARCHAR(191) NULL DEFAULT 'Komentar',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `diskusi_kerjasama_kerjasama_id_created_at_idx`(`kerjasama_id`, `created_at` DESC),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_UnitToUser` (
    `A` VARCHAR(191) NOT NULL,
    `B` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `_UnitToUser_AB_unique`(`A`, `B`),
    INDEX `_UnitToUser_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_PermissionToRole` (
    `A` VARCHAR(191) NOT NULL,
    `B` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `_PermissionToRole_AB_unique`(`A`, `B`),
    INDEX `_PermissionToRole_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `units` ADD CONSTRAINT `units_created_by_id_fkey` FOREIGN KEY (`created_by_id`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kerjasama` ADD CONSTRAINT `kerjasama_unit_id_fkey` FOREIGN KEY (`unit_id`) REFERENCES `units`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kerjasama_terkait` ADD CONSTRAINT `kerjasama_terkait_asal_kerjasama_id_fkey` FOREIGN KEY (`asal_kerjasama_id`) REFERENCES `kerjasama`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kerjasama_terkait` ADD CONSTRAINT `kerjasama_terkait_tujuan_kerjasama_id_fkey` FOREIGN KEY (`tujuan_kerjasama_id`) REFERENCES `kerjasama`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dokumen_kerjasama` ADD CONSTRAINT `dokumen_kerjasama_kerjasama_id_fkey` FOREIGN KEY (`kerjasama_id`) REFERENCES `kerjasama`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dokumen_kerjasama` ADD CONSTRAINT `dokumen_kerjasama_dokumen_surat_permohonan_id_fkey` FOREIGN KEY (`dokumen_surat_permohonan_id`) REFERENCES `File`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dokumen_kerjasama` ADD CONSTRAINT `dokumen_kerjasama_dokumen_proposal_id_fkey` FOREIGN KEY (`dokumen_proposal_id`) REFERENCES `File`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `dokumen_kerjasama` ADD CONSTRAINT `dokumen_kerjasama_dokumen_draf_ajuan_id_fkey` FOREIGN KEY (`dokumen_draf_ajuan_id`) REFERENCES `File`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `diskusi_kerjasama` ADD CONSTRAINT `diskusi_kerjasama_kerjasama_id_fkey` FOREIGN KEY (`kerjasama_id`) REFERENCES `kerjasama`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `diskusi_kerjasama` ADD CONSTRAINT `diskusi_kerjasama_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `diskusi_kerjasama` ADD CONSTRAINT `diskusi_kerjasama_lampiran_file_id_fkey` FOREIGN KEY (`lampiran_file_id`) REFERENCES `File`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_UnitToUser` ADD CONSTRAINT `_UnitToUser_A_fkey` FOREIGN KEY (`A`) REFERENCES `units`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_UnitToUser` ADD CONSTRAINT `_UnitToUser_B_fkey` FOREIGN KEY (`B`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_PermissionToRole` ADD CONSTRAINT `_PermissionToRole_A_fkey` FOREIGN KEY (`A`) REFERENCES `permissions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_PermissionToRole` ADD CONSTRAINT `_PermissionToRole_B_fkey` FOREIGN KEY (`B`) REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
