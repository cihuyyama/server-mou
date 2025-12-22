import { FastifyReply, FastifyRequest } from "fastify";
import { CreateKerjasamaInput, ReviewApproveInput, ReviewRequestRevisionInput } from "./kerjasama.schema";
import KerjasamaService from "./kerjasama.service";
import { errorFilter } from "../../middlewares/error-handling";


export async function createKerjasamaHandler(
    request: FastifyRequest<{
        Body: CreateKerjasamaInput
    }>,
    reply: FastifyReply
) {
    try {
        const body = request.body
        const kerjasama = await KerjasamaService.createKerjasama(body, request.user)

        reply.code(201).send({
            message: "Kerjasama created successfully",
            data: kerjasama,
            status: "success"
        })
    } catch (error) {
        errorFilter(error, reply)
    }
}

export async function getAllKerjasamaHandler(
    request: FastifyRequest<{
        Querystring: {
            jenis?: string,
            statusDokumen?: string,
            statusProses?: string,
            statusPersetujuan?: string,
            unitId?: string,
            search?: string
        }
    }>,
    reply: FastifyReply
) {
    try {
        const { 
            jenis,
            statusDokumen,
            statusProses,
            statusPersetujuan,
            unitId,
            search
         } = request.query

        const kerjasama = await KerjasamaService.getAllKerjasama(
            jenis,
            statusDokumen,
            statusProses,
            statusPersetujuan,
            unitId,
            search
        )

        reply.code(200).send({
            message: "Kerjasama retrieved successfully",
            data: kerjasama,
            status: "success"
        })
    } catch (error) {
        errorFilter(error, reply)
    }
}

export async function getKerjasamaByIdHandler(
    request: FastifyRequest<{
        Params: {
            id: string
        }
    }>,
    reply: FastifyReply
) {
    try {
        const { id } = request.params

        const kerjasama = await KerjasamaService.getKerjasamaById(id, request.user)

        if (!kerjasama) {
            reply.code(404).send({
                message: "Kerjasama not found",
                status: "error"
            })
            return
        }

        reply.code(200).send({
            message: "Kerjasama retrieved successfully",
            data: kerjasama,
            status: "success"
        })
    } catch (error) {
        errorFilter(error, reply)
    }
}

export async function updateKerjasamaHandler(
    request: FastifyRequest<{
        Body: CreateKerjasamaInput,
        Params: {
            id: string
        }
    }>,
    reply: FastifyReply
) {
    try {
        const { id } = request.params
        const body = request.body

        const kerjasama = await KerjasamaService.updateKerjasama(id, body, request.user)

        reply.code(200).send({
            message: "Kerjasama updated successfully",
            data: kerjasama,
            status: "success"
        })
    } catch (error) {
        errorFilter(error, reply)
    }
}

export async function submitKerjasamaHandler(
    request: FastifyRequest<{
        Params: { id: string }
    }>,
    reply: FastifyReply
) {
    try {
        const { id } = request.params;
        const kerjasama = await KerjasamaService.submitKerjasama(id, request.user);

        reply.code(200).send({
            message: "Kerjasama submitted successfully",
            data: kerjasama,
            status: "success",
        });
    } catch (error) {
        errorFilter(error, reply);
    }
}

export async function resubmitKerjasamaHandler(
    request: FastifyRequest<{
        Params: { id: string }
    }>,
    reply: FastifyReply
) {
    try {
        const { id } = request.params;
        const kerjasama = await KerjasamaService.resubmitKerjasama(id, request.user);

        reply.code(200).send({
            message: "Kerjasama resubmitted successfully",
            data: kerjasama,
            status: "success",
        });
    } catch (error) {
        errorFilter(error, reply);
    }
}

export async function reviewApproveHandler(
    request: FastifyRequest<{
        Params: { id: string }
        Body: ReviewApproveInput
    }>,
    reply: FastifyReply
) {
    try {
        const { id } = request.params;
        const kerjasama = await KerjasamaService.reviewApprove(id, request.user, request.body);

        reply.code(200).send({
            message: "Ajuan approved",
            data: kerjasama,
            status: "success",
        });
    } catch (error) {
        errorFilter(error, reply);
    }
}

export async function reviewRequestRevisionHandler(
    request: FastifyRequest<{
        Params: { id: string }
        Body: ReviewRequestRevisionInput
    }>,
    reply: FastifyReply
) {
    try {
        const { id } = request.params;
        const kerjasama = await KerjasamaService.reviewRequestRevision(id, request.user, request.body);

        reply.code(200).send({
            message: "Revisi diminta",
            data: kerjasama,
            status: "success",
        });
    } catch (error) {
        errorFilter(error, reply);
    }
}

export async function deleteKerjasamaHandler(
    request: FastifyRequest<{
        Params: {
            id: string
        }
    }>,
    reply: FastifyReply
) {
    try {
        const { id } = request.params

        const kerjasama = await KerjasamaService.deleteKerjasama(id)

        reply.code(200).send({
            message: "Kerjasama deleted successfully",
            data: kerjasama,
            status: "success"
        })
    } catch (error) {
        errorFilter(error, reply)
    }
}
