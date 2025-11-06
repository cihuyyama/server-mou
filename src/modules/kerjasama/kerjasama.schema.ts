import { buildJsonSchemas } from "fastify-zod";
import z from "zod";

const createKerjasamaSchema = z.object({
    unitId: z.string({
        required_error: "Unit ID is required",
    }),
    jenis: z.string({
        required_error: "Jenis kerjasama is required",
    }),
    nomorDokumen: z.string({
        required_error: "Nomor dokumen is required",
    }),
    judul: z.string({
        required_error: "Judul is required",
    }),
    tanggalEntry: z.date().optional(),
    tanggalMulai: z.date().optional(),
    tanggalBerakhir: z.date().optional(),
    teleponPengaju: z.string().optional(),
    emailPengaju: z.string().email().optional(),
    lingkup: z.string().optional(),
    statusProses: z.string().optional(),
    statusPersetujuan: z.string().optional(),
    catatanStatus: z.string().optional(),
    lampiranURL: z.string().optional(),
    statusDokumen: z.string().optional(),
    idDokumenRelasi: z.array(z.string()).optional(),
})

export type CreateKerjasamaInput = z.infer<typeof createKerjasamaSchema>;
export type UpdateKerjasamaData = Partial<Omit<CreateKerjasamaInput, 'idDokumenRelasi'>>;

    export const { schemas: kerjasamaSchemas, $ref } = buildJsonSchemas(
        {
            createKerjasamaSchema,
        },
        {
            $id: "kerjasamaSchemas",
        }
    )