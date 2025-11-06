import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { userSchemas } from "./modules/user/user.schema";
import { authRoutes, userRoutes } from "./modules/user/user.route";
import { unitSchema } from "./modules/unit/unit.schema";
import { unitRoutes } from "./modules/unit/unit.route";
import { permissionSchema } from "./modules/permission/permission.schema";
import { roleSchema } from "./modules/role/role.schema";
import permissionRoutes from "./modules/permission/permission.route";
import roleRoutes from "./modules/role/role.route";
import kerjasamaRoutes from "./modules/kerjasama/kerjasama.route";
import { kerjasamaSchemas } from "./modules/kerjasama/kerjasama.schema";

export async function serverRoutes(app: FastifyInstance) {
    for (const schema of [
        ...userSchemas,
        ...unitSchema,
        ...permissionSchema,
        ...roleSchema,
        ...kerjasamaSchemas,
    ]) {
        app.addSchema(schema)
    }

    app.get('/', async () => {
        return { health: 'Ok' }
    })

    app.register(authRoutes, { prefix: '/api/v1/auth' })
    app.register(userRoutes, { prefix: '/api/v1/users' })
    app.register(unitRoutes, { prefix: '/api/v1/unit' })
    app.register(permissionRoutes, { prefix: '/api/v1/permissions' })
    app.register(roleRoutes, { prefix: '/api/v1/roles' })
    app.register(kerjasamaRoutes, { prefix: '/api/v1/kerjasama' })
}