import { db } from "../../config/prisma";
import { CreateKerjasamaInput, UpdateKerjasamaData } from "./kerjasama.schema";

class KerjasamaRepository {
    static async Insert(data: CreateKerjasamaInput) {
        const relasiData = data.idDokumenRelasi?.map(tujuanId => ({
            tujuanKerjasama: {
                connect: { id: tujuanId }
            }
        }));

        const kerjasama = await db.kerjasama.create({
            data: {
                unitId: data.unitId,
                jenis: data.jenis,
                nomorDokumen: data.nomorDokumen,
                judul: data.judul,
                tanggalEntry: data.tanggalEntry,
                tanggalMulai: data.tanggalMulai,
                tanggalBerakhir: data.tanggalBerakhir,
                teleponPengaju: data.teleponPengaju,
                emailPengaju: data.emailPengaju,
                lingkup: data.lingkup,
                statusProses: data.statusProses,
                statusPersetujuan: data.statusPersetujuan,
                catatanStatus: data.catatanStatus,
                lampiranURL: data.lampiranURL,
                statusDokumen: data.statusDokumen,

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
                unitId,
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
            }
        })

        return kerjasama
    }

    static async Update(id: string, data: CreateKerjasamaInput) {
        const { idDokumenRelasi: idDokumenRelasiAsal, ...updateData } = data;

        const existingKerjasama = await db.kerjasama.findUnique({
            where: {
                id
            },
        })
        if (!existingKerjasama) {
            throw new Error("Kerjasama not found")
        }

        const kerjasama = await db.kerjasama.update({
            where: {
                id
            },
            data: {
                ...updateData,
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
}

export default KerjasamaRepository