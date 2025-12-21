import { db } from "../../config/prisma";
import { CreateKerjasamaInput, KerjasamaFlowFields } from "./kerjasama.schema";

type CreateKerjasamaPayload = CreateKerjasamaInput & Partial<KerjasamaFlowFields>;

class KerjasamaRepository {
    static async Insert(data: CreateKerjasamaPayload) {
        const relasiData = data.idDokumenRelasi?.map(tujuanId => ({
            tujuanKerjasama: {
                connect: { id: tujuanId }
            }
        }));

        // Auto-calculate tanggalBerakhir dari tanggalMulai + durasiKerjasama
        let tanggalBerakhir = data.tanggalBerakhir;
        if (data.tanggalMulai && data.durasiKerjasama) {
            const endDate = new Date(data.tanggalMulai);
            endDate.setFullYear(endDate.getFullYear() + data.durasiKerjasama);
            tanggalBerakhir = endDate;
        }

        const kerjasama = await db.kerjasama.create({
            data: {
                jenis: data.jenis,
                nomorDokumen: data.nomorDokumen,
                judul: data.judul,
                tanggalEntry: data.tanggalEntry,
                tanggalMulai: data.tanggalMulai,
                tanggalBerakhir: tanggalBerakhir,
                teleponPengaju: data.teleponPengaju,
                emailPengaju: data.emailPengaju,
                
                // Field Baru - Info Mitra
                jenisMitra: data.jenisMitra,
                lingkup: data.lingkup,
                namaInstitusi: data.namaInstitusi,
                alamatProvinsi: data.alamatProvinsi,
                alamatKota: data.alamatKota,
                alamatNegara: data.alamatNegara,
                
                // Kontak Person Institusi
                kontakNama: data.kontakNama,
                kontakJabatan: data.kontakJabatan,
                kontakEmail: data.kontakEmail,
                kontakWA: data.kontakWA,
                kontakWebsite: data.kontakWebsite,
                
                // Durasi dan Persetujuan
                durasiKerjasama: data.durasiKerjasama,
                persetujuanDekan: data.persetujuanDekan,
                pdfReviewURL: data.pdfReviewURL,
                
                // Status legacy (dipertahankan untuk backward compatibility)
                statusProses: data.statusProses,
                statusPersetujuan: data.statusPersetujuan,
                catatanStatus: data.catatanStatus,
                lampiranURL: data.lampiranURL,
                statusDokumen: data.statusDokumen,

                // Flow baru
                status: data.status ?? "DRAFT",
                returnToStatus: data.returnToStatus ?? null,
                revisionRequestedBy: data.revisionRequestedBy ?? null,
                pengajuRole: data.pengajuRole,
                pengajuUserId: data.pengajuUserId,
                submittedAt: data.submittedAt,
                resubmittedAt: data.resubmittedAt,
                completedAt: data.completedAt,

                ...(data.unitId && {
                    unit: {
                        connect: { id: data.unitId }
                    }
                }),

                ...(relasiData && relasiData.length > 0 && {
                    kerjasamaTerkaitDari: {
                        create: relasiData
                    }
                })
            }
        })

        return kerjasama
    }

    static async FindAll(
        jenis?: string,
        statusDokumen?: string,
        statusProses?: string,
        statusPersetujuan?: string,
        unitId?: string,
        search?: string
    ) {
        const kerjasama = await db.kerjasama.findMany({
            where: {
                jenis,
                statusDokumen,
                statusProses,
                statusPersetujuan,
                ...(unitId ? { unit: { id: unitId } } : {}),
                judul: {
                    contains: search,
                }
            },
            include: {

            }
        })

        return kerjasama
    }

    static async FindById(id: string) {
        const kerjasama = await db.kerjasama.findUnique({
            where: {
                id
            },
            include: {
                dokumenKerjasama: true,
                DiskusiKerjasama: true,
                kerjasamaTerkaitDari: {
                    select: {
                        tujuanKerjasama: true
                    }
                },
                kerjasamaTerkaitKe: {
                    select: {
                        asalKerjasama: true
                    }
                },
                unit: true,
                ajuanReviews: {
                    orderBy: {
                        createdAt: 'desc'
                    }
                }
            }
        })

        return kerjasama
    }

    static async Update(id: string, data: CreateKerjasamaPayload) {
        const { idDokumenRelasi: idDokumenRelasiAsal, unitId, ...updateData } = data;

        const existingKerjasama = await db.kerjasama.findUnique({
            where: {
                id
            },
        })
        if (!existingKerjasama) {
            throw new Error("Kerjasama not found")
        }

        // Auto-calculate tanggalBerakhir jika tanggalMulai atau durasiKerjasama berubah
        let tanggalBerakhir = updateData.tanggalBerakhir;
        if (updateData.tanggalMulai && updateData.durasiKerjasama) {
            const endDate = new Date(updateData.tanggalMulai);
            endDate.setFullYear(endDate.getFullYear() + updateData.durasiKerjasama);
            tanggalBerakhir = endDate;
        } else if (updateData.tanggalMulai && existingKerjasama.durasiKerjasama) {
            // Jika hanya tanggalMulai yang diupdate, gunakan durasi yang existing
            const endDate = new Date(updateData.tanggalMulai);
            endDate.setFullYear(endDate.getFullYear() + existingKerjasama.durasiKerjasama);
            tanggalBerakhir = endDate;
        } else if (updateData.durasiKerjasama && existingKerjasama.tanggalMulai) {
            // Jika hanya durasi yang diupdate, gunakan tanggalMulai yang existing
            const endDate = new Date(existingKerjasama.tanggalMulai);
            endDate.setFullYear(endDate.getFullYear() + updateData.durasiKerjasama);
            tanggalBerakhir = endDate;
        }

        const kerjasama = await db.kerjasama.update({
            where: {
                id
            },
            data: {
                ...updateData,
                tanggalBerakhir: tanggalBerakhir,
                ...(unitId && {
                    unit: {
                        connect: { id: unitId }
                    }
                })
            }
        })
        return kerjasama
    }

    static async Delete(id: string) {
        const kerjasama = await db.kerjasama.findUnique({
            where: {
                id
            },
        })
        if (!kerjasama) {
            throw new Error("Kerjasama not found")
        }

        return db.kerjasama.delete({
            where: {
                id
            }
        })
    }

    static async UpdateFlowFields(id: string, data: Partial<KerjasamaFlowFields>) {
        return db.kerjasama.update({
            where: { id },
            data,
        });
    }

    static async AddReviewLog(data: {
        kerjasamaId: string;
        stageStatus: string;
        actorUserId: string;
        actorRole: string;
        action: string;
        note: string;
        attachmentUrl?: string | null;
    }) {
        return db.ajuanReview.create({
            data: {
                kerjasamaId: data.kerjasamaId,
                stageStatus: data.stageStatus,
                actorUserId: data.actorUserId,
                actorRole: data.actorRole,
                action: data.action,
                note: data.note,
                attachmentUrl: data.attachmentUrl,
            }
        })
    }
}

export default KerjasamaRepository
