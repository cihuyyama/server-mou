import { FastifyInstance } from "fastify";
import { createKerjasamaHandler, deleteKerjasamaHandler, getAllKerjasamaHandler, getKerjasamaByIdHandler, resubmitKerjasamaHandler, reviewApproveHandler, reviewRequestRevisionHandler, submitKerjasamaHandler, updateKerjasamaHandler } from "./kerjasama.controller";
import { $ref } from "./kerjasama.schema";

async function kerjasamaRoutes(app: FastifyInstance) {
    app.post(
        '/',
        {
            schema: {
                tags: ['Kerjasama'],
                body: $ref('createKerjasamaSchema'),
            },
            preHandler: [app.authenticate]
        },
        createKerjasamaHandler
    )

    app.get(
        '/',
        {
            schema: {
                tags: ['Kerjasama'],
                querystring: {
                    type: 'object',
                    properties: {
                        jenis: { type: 'string' },
                        statusDokumen: { type: 'string' },
                        statusProses: { type: 'string' },
                        statusPersetujuan: { type: 'string' },
                        unitId: { type: 'string' },
                        search: { type: 'string' }
                    }
                }
            },
            preHandler: [app.authenticate]
        },
        getAllKerjasamaHandler
    )

    app.get(
        '/:id',
        {
            schema: {
                tags: ['Kerjasama'],
                params: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' }
                    }
                }
            },
            preHandler: [app.authenticate]
        },
        getKerjasamaByIdHandler
    )

    app.put(
        '/:id',
        {
            schema: {
                tags: ['Kerjasama'],
                params: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' }
                    }
                },
                body: $ref('createKerjasamaSchema')
            },
            preHandler: [app.authenticate]
        },
        updateKerjasamaHandler
    )

    app.delete(
        '/:id',
        {
            schema: {
                tags: ['Kerjasama'],
                params: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' }
                    }
                }
            },
            preHandler: [app.authenticate]
        },
        deleteKerjasamaHandler
    )

    app.post(
        '/:id/submit',
        {
            schema: {
                tags: ['Kerjasama'],
                params: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' }
                    }
                }
            },
            preHandler: [app.authenticate]
        },
        submitKerjasamaHandler
    )

    app.post(
        '/:id/resubmit',
        {
            schema: {
                tags: ['Kerjasama'],
                params: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' }
                    }
                }
            },
            preHandler: [app.authenticate]
        },
        resubmitKerjasamaHandler
    )

    app.post(
        '/:id/review/approve',
        {
            schema: {
                tags: ['Kerjasama'],
                params: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' }
                    }
                },
                body: $ref('reviewApproveSchema')
            },
            preHandler: [app.authenticate]
        },
        reviewApproveHandler
    )

    app.post(
        '/:id/review/revision',
        {
            schema: {
                tags: ['Kerjasama'],
                params: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' }
                    }
                },
                body: $ref('reviewRequestRevisionSchema')
            },
            preHandler: [app.authenticate]
        },
        reviewRequestRevisionHandler
    )
}

export default kerjasamaRoutes;
