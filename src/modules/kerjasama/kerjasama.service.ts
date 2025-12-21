import { UserPayload } from "../../global";
import KerjasamaRepository from "./kerjasama.repository";
import { CreateKerjasamaInput, KerjasamaStatus, ReviewApproveInput, ReviewRequestRevisionInput } from "./kerjasama.schema";

const STATUS = {
    DRAFT: "DRAFT",
    PENGAJUAN_DOKUMEN: "PENGAJUAN_DOKUMEN",
    VERIFIKASI_FAKULTAS: "VERIFIKASI_FAKULTAS",
    REVIEW_DKG: "REVIEW_DKG",
    REVIEW_DKGE: "REVIEW_DKGE",
    REVIEW_WR: "REVIEW_WR",
    REVIEW_BLK: "REVIEW_BLK",
    REVISI: "REVISI",
    SELESAI: "SELESAI",
} as const;

const ROLE_STAGE_MAP: Record<string, KerjasamaStatus> = {
    FAKULTAS: STATUS.VERIFIKASI_FAKULTAS,
    DKG: STATUS.REVIEW_DKG,
    DKGE: STATUS.REVIEW_DKGE,
    WR: STATUS.REVIEW_WR,
    BLK: STATUS.REVIEW_BLK,
};

const REVIEW_SEQUENCE: KerjasamaStatus[] = [
    STATUS.REVIEW_DKG,
    STATUS.REVIEW_DKGE,
    STATUS.REVIEW_WR,
    STATUS.REVIEW_BLK,
];

const PENGAJU_ROLES = new Set(["PRODI", "FAKULTAS"]);

function nextStatusFromReview(current: KerjasamaStatus): KerjasamaStatus {
    if (current === STATUS.VERIFIKASI_FAKULTAS) return STATUS.REVIEW_DKG;
    if (current === STATUS.REVIEW_BLK) return STATUS.SELESAI;

    const idx = REVIEW_SEQUENCE.indexOf(current);
    if (idx === -1) {
        return current;
    }
    return REVIEW_SEQUENCE[idx + 1] ?? STATUS.SELESAI;
}

function ensureReviewerAllowed(role: string | undefined, status: string) {
    if (!role) return false;
    const normalized = role.toUpperCase();
    const requiredStage = ROLE_STAGE_MAP[normalized];
    return requiredStage === status;
}

function computeAllowedActions(kerjasama: any, user?: UserPayload) {
    const actions: string[] = [];
    const role = user?.role?.name?.toUpperCase();
    const status = kerjasama.status as KerjasamaStatus;
    const isPengajuUser = kerjasama.pengajuUserId ? kerjasama.pengajuUserId === user?.id : PENGAJU_ROLES.has(role ?? "");

    if (status === STATUS.SELESAI) {
        return actions;
    }

    if (isPengajuUser) {
        if (status === STATUS.DRAFT) {
            actions.push("submit", "edit");
        } else if (status === STATUS.REVISI) {
            actions.push("resubmit", "edit");
        }
    }

    if (status === STATUS.REVISI) {
        return actions;
    }

    if (role && ensureReviewerAllowed(role, status)) {
        actions.push("approve", "request_revision");
    }

    return actions;
}

function filterReviewHistory(history: any[], role?: string) {
    const normalized = role?.toUpperCase();
    if (normalized && PENGAJU_ROLES.has(normalized)) {
        return [];
    }
    return history;
}

class KerjasamaService {
    static async createKerjasama(data: CreateKerjasamaInput, user?: UserPayload) {
        const kerjasama = await KerjasamaRepository.Insert({
            ...data,
            status: STATUS.DRAFT,
            pengajuUserId: user?.id,
            pengajuRole: user?.role?.name?.toUpperCase(),
            returnToStatus: null,
            revisionRequestedBy: null,
        })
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

    static async getKerjasamaById(id: string, user?: UserPayload) {
        const kerjasama = await KerjasamaRepository.FindById(id)
        if (!kerjasama) {
            return null;
        }

        const allowed_actions = computeAllowedActions(kerjasama, user);
        const review_history = filterReviewHistory(kerjasama.ajuanReviews || [], user?.role?.name);

        return {
            ...kerjasama,
            allowed_actions,
            review_history,
        }
    }

    static async updateKerjasama(id: string, data: CreateKerjasamaInput, user?: UserPayload) {
        const existing = await KerjasamaRepository.FindById(id);
        if (!existing) {
            throw new Error("Kerjasama not found");
        }

        const status = (existing.status as KerjasamaStatus) || STATUS.DRAFT;
        if (status !== STATUS.REVISI && status !== STATUS.DRAFT) {
            throw new Error("Kerjasama is locked; only editable in DRAFT or REVISI.");
        }

        const kerjasama = await KerjasamaRepository.Update(id, {
            ...data,
            pengajuUserId: existing.pengajuUserId ?? user?.id,
            pengajuRole: existing.pengajuRole ?? user?.role?.name?.toUpperCase(),
        })
        return kerjasama
    }

    static async deleteKerjasama(id: string) {
        const kerjasama = await KerjasamaRepository.Delete(id)
        return kerjasama
    }

    static async submitKerjasama(id: string, user: UserPayload) {
        const kerjasama = await KerjasamaRepository.FindById(id);
        if (!kerjasama) throw new Error("Kerjasama not found");

        const currentStatus = kerjasama.status as KerjasamaStatus;
        if (currentStatus !== STATUS.DRAFT) {
            throw new Error("Kerjasama sudah diajukan atau sedang diproses");
        }

        const role = user.role?.name?.toUpperCase();
        if (!role || !PENGAJU_ROLES.has(role)) {
            throw new Error("Hanya Prodi/Fakultas yang boleh submit");
        }

        const nextStatus = role === "PRODI" ? STATUS.VERIFIKASI_FAKULTAS : STATUS.REVIEW_DKG;
        const updated = await KerjasamaRepository.UpdateFlowFields(id, {
            status: nextStatus,
            submittedAt: new Date(),
            returnToStatus: null,
            revisionRequestedBy: null,
            pengajuRole: role,
            pengajuUserId: user.id,
            resubmittedAt: null,
            completedAt: null,
        });

        return updated;
    }

    static async resubmitKerjasama(id: string, user: UserPayload) {
        const kerjasama = await KerjasamaRepository.FindById(id);
        if (!kerjasama) throw new Error("Kerjasama not found");

        const currentStatus = kerjasama.status as KerjasamaStatus;
        if (currentStatus !== STATUS.REVISI) {
            throw new Error("Kerjasama tidak dalam status REVISI");
        }

        if (kerjasama.pengajuUserId && kerjasama.pengajuUserId !== user.id) {
            throw new Error("Hanya pengaju yang boleh resubmit");
        }

        const nextStatus = (kerjasama.returnToStatus as KerjasamaStatus) || STATUS.REVIEW_DKG;
        const updated = await KerjasamaRepository.UpdateFlowFields(id, {
            status: nextStatus,
            resubmittedAt: new Date(),
            revisionRequestedBy: null,
            returnToStatus: null,
        });

        return updated;
    }

    static async reviewApprove(id: string, user: UserPayload, input: ReviewApproveInput) {
        const kerjasama = await KerjasamaRepository.FindById(id);
        if (!kerjasama) throw new Error("Kerjasama not found");

        const currentStatus = kerjasama.status as KerjasamaStatus;
        const role = user.role?.name?.toUpperCase();

        if (!ensureReviewerAllowed(role, currentStatus)) {
            throw new Error("Tidak memiliki izin untuk approve pada tahap ini");
        }

        const nextStatus = nextStatusFromReview(currentStatus);
        const attachment = role === "DKGE" ? input.attachmentUrl ?? null : null;

        const updated = await KerjasamaRepository.UpdateFlowFields(id, {
            status: nextStatus,
            returnToStatus: null,
            revisionRequestedBy: null,
            completedAt: nextStatus === STATUS.SELESAI ? new Date() : kerjasama.completedAt,
        });

        await KerjasamaRepository.AddReviewLog({
            kerjasamaId: id,
            stageStatus: currentStatus,
            actorUserId: user.id,
            actorRole: role ?? "",
            action: "APPROVE",
            note: input.note ?? "",
            attachmentUrl: attachment,
        });

        return updated;
    }

    static async reviewRequestRevision(id: string, user: UserPayload, input: ReviewRequestRevisionInput) {
        const kerjasama = await KerjasamaRepository.FindById(id);
        if (!kerjasama) throw new Error("Kerjasama not found");

        const currentStatus = kerjasama.status as KerjasamaStatus;
        const role = user.role?.name?.toUpperCase();

        if (!ensureReviewerAllowed(role, currentStatus)) {
            throw new Error("Tidak memiliki izin untuk meminta revisi pada tahap ini");
        }

        const attachment = role === "DKGE" ? input.attachmentUrl ?? null : null;

        const updated = await KerjasamaRepository.UpdateFlowFields(id, {
            status: STATUS.REVISI,
            returnToStatus: currentStatus,
            revisionRequestedBy: role,
        });

        await KerjasamaRepository.AddReviewLog({
            kerjasamaId: id,
            stageStatus: currentStatus,
            actorUserId: user.id,
            actorRole: role ?? "",
            action: "REQUEST_REVISION",
            note: input.note,
            attachmentUrl: attachment,
        });

        return updated;
    }
}

export default KerjasamaService
