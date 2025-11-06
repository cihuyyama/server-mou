import KerjasamaRepository from "./kerjasama.repository";
import { CreateKerjasamaInput } from "./kerjasama.schema";

class KerjasamaService {
    static async createKerjasama(data: CreateKerjasamaInput) {
        const kerjasama = await KerjasamaRepository.Insert(data)
        return kerjasama
    } 

    static async getAllKerjasama(
        jenis?: string,
        statusDokumen?: string,
        statusProses?: string,
        statusPersetujuan?: string,
        unitId?: string,
        search?: string
    ) {
        const kerjasama = await KerjasamaRepository.FindAll(jenis, statusDokumen, statusProses, statusPersetujuan, unitId, search)
        return kerjasama
    }

    static async getKerjasamaById(id: string) {
        const kerjasama = await KerjasamaRepository.FindById(id)
        return kerjasama
    }

    static async updateKerjasama(id: string, data: CreateKerjasamaInput) {
        const kerjasama = await KerjasamaRepository.Update(id, data)
        return kerjasama
    }

    static async deleteKerjasama(id: string) {
        const kerjasama = await KerjasamaRepository.Delete(id)
        return kerjasama
    }
}

export default KerjasamaService