import { buildJsonSchemas } from "fastify-zod";
import { z } from "zod";

const createUnitSchema = z.object({
    name: z.string({
        required_error: 'Name Unit is required',
    }),
    categoryId: z.string().optional(),
})

export const unitResponseSchema = z.object({
    id: z.string(),
    ...createUnitSchema.shape,
    createdAt: z.string(),
    updatedAt: z.string(),
})

export type CreateUnitInput = z.infer<typeof createUnitSchema>;

export const { schemas: unitSchema, $ref } = buildJsonSchemas({
    createUnitSchema: createUnitSchema,
    unitResponseSchema: unitResponseSchema,
},
{
    $id: 'unitSchema',
})