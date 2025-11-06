import { FastifyInstance } from "fastify";
import { createKerjasamaHandler, deleteKerjasamaHandler, getAllKerjasamaHandler, getKerjasamaByIdHandler, updateKerjasamaHandler } from "./kerjasama.controller";
import { $ref } from "./kerjasama.schema";

async function kerjasamaRoutes(app: FastifyInstance) {
    app.post(
        '/',
        {
            schema: {
                tags: ['Kerjasama'],
                body: $ref('createKerjasamaSchema'),
            },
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

}

export default kerjasamaRoutes;