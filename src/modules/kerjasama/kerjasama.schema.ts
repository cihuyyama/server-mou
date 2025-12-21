import { buildJsonSchemas } from "fastify-zod";
import z from "zod";

export const kerjasamaStatusEnum = z.enum([
    "DRAFT",
    "PENGAJUAN_DOKUMEN",
    "VERIFIKASI_FAKULTAS",
    "REVIEW_DKG",
    "REVIEW_DKGE",
    "REVIEW_WR",
    "REVIEW_BLK",
    "REVISI",
    "SELESAI",
]);

export type KerjasamaStatus = z.infer<typeof kerjasamaStatusEnum>;

const createKerjasamaSchema = z.object({
    // Basic Info (unit auto-detect via login, jadi optional di schema tapi wajib di controller)
    unitId: z.string().optional(),
    jenis: z.string({
        required_error: "Jenis kerjasama is required",
    }),
    nomorDokumen: z.string({
        required_error: "Nomor dokumen is required",
    }),
    judul: z.string({
        required_error: "Judul is required",
    }),
    
    // Tanggal
    tanggalEntry: z.date().optional(),
    tanggalMulai: z.date({
        required_error: "Tanggal mulai is required",
    }),
    // tanggalBerakhir akan di-auto calculate, jadi optional
    tanggalBerakhir: z.date().optional(),
    
    // Contact Info Pengaju
    teleponPengaju: z.string().optional(),
    emailPengaju: z.string().email().optional(),
    
    // Field Baru - Info Mitra
    jenisMitra: z.enum(["Universitas", "Dudika"], {
        required_error: "Jenis mitra is required",
    }),
    lingkup: z.enum(["Nasional", "Internasional"], {
        required_error: "Lingkup is required",
    }),
    namaInstitusi: z.string({
        required_error: "Nama institusi is required",
    }),
    
    // Alamat (conditional based on lingkup)
    alamatProvinsi: z.string().optional(), // wajib untuk Nasional
    alamatKota: z.string().optional(), // wajib untuk Nasional
    alamatNegara: z.string().optional(), // wajib untuk Internasional
    
    // Kontak Person Institusi
    kontakNama: z.string({
        required_error: "Nama kontak person is required",
    }),
    kontakJabatan: z.string({
        required_error: "Jabatan kontak person is required",
    }),
    kontakEmail: z.string({
        required_error: "Email kontak person is required",
    }).email({
        message: "Email kontak person harus valid",
    }),
    kontakWA: z.string().optional(),
    kontakWebsite: z.string().url().optional().or(z.literal("")),
    
    // Durasi Kerjasama
    durasiKerjasama: z.number().min(1).max(5, {
        message: "Durasi kerjasama harus antara 1-5 tahun",
    }),

    // Status (akan diatur otomatis oleh backend)
    statusProses: z.string().optional(),
    statusPersetujuan: z.string().optional(),
    statusDokumen: z.string().optional(),
    catatanStatus: z.string().optional(), // hanya untuk reviewer
    
    // Persetujuan & Upload
    persetujuanDekan: z.boolean().optional().default(false), // wajib untuk prodi
    pdfReviewURL: z.string().optional(),
    lampiranURL: z.string().optional(),
    
    // Relasi dokumen
    idDokumenRelasi: z.array(z.string()).optional(),
})

export const reviewApproveSchema = z.object({
    note: z.string().optional(),
    attachmentUrl: z.string().url().optional(),
})

export const reviewRequestRevisionSchema = z.object({
    note: z.string({
        required_error: "Note is required",
    }).min(1),
    attachmentUrl: z.string().url().optional(),
})

export type CreateKerjasamaInput = z.infer<typeof createKerjasamaSchema>;
export type UpdateKerjasamaData = Partial<Omit<CreateKerjasamaInput, 'idDokumenRelasi'>>;

export type KerjasamaFlowFields = {
    status?: KerjasamaStatus;
    returnToStatus?: KerjasamaStatus | null;
    revisionRequestedBy?: string | null;
    pengajuUserId?: string | null;
    pengajuRole?: string | null;
    submittedAt?: Date | null;
    resubmittedAt?: Date | null;
    completedAt?: Date | null;
};

export type ReviewApproveInput = z.infer<typeof reviewApproveSchema>;
export type ReviewRequestRevisionInput = z.infer<typeof reviewRequestRevisionSchema>;

export const { schemas: kerjasamaSchemas, $ref } = buildJsonSchemas(
    {
        createKerjasamaSchema,
        reviewApproveSchema,
        reviewRequestRevisionSchema,
    },
    {
        $id: "kerjasamaSchemas",
    }
)
