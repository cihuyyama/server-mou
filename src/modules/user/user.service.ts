import { db } from "../../config/prisma";
import { hashPassword, verifyPassword } from "../../utils/hash";
import RoleRepository from "../role/role.repository";
import UserRepository from "./user.repository";
import { CreateUserInput, LoginUserInput, UpdateUserInput } from "./user.schema";

class UserService {
    static async Register(data: CreateUserInput) {
        const {
            hash,
            salt,
        } = hashPassword(data.password)

        const user = await UserRepository.FindByEmail(data.email);
        if (user) {
            throw new Error("Email already exists");
        }

        const role = await RoleRepository.FindOne(data.roleId ?? "");
        if (!role) {
            data.roleId = undefined;
        }

        const newUser = await UserRepository.Insert(data.email, hash, salt, data.username, data.roleId, data.unitIds);
        return newUser
    }

    static async Login(data: LoginUserInput) {
        const user = await UserRepository.FindByEmail(data.email)
        if (!user) {
            throw new Error("User not found")
        }

        const isValidPassword = verifyPassword({
            candidatePassword: data.password,
            salt: user.salt,
            hash: user.password,
        })
        if (!isValidPassword) {
            throw new Error("Invalid password")
        }

        const payload = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        }

        return payload
    }

    static async GetAllUsers(username?: string) {
        const users = await UserRepository.FindAll(username)
        return users
    }


    static async GetUserById(id: string) {
        const user = await UserRepository.FindById(id)
        if (!user) {
            throw new Error("User not found")
        }

        return user
    }

    static async UpdateUser(id: string, data: UpdateUserInput) {
        const user = await UserRepository.Update(id, data)
        if (!user) {
            throw new Error("User not found")
        }

        return user
    }

    static async changePassword(userId: string, oldPassword: string, newPassword: string) {
        const user = await UserRepository.FindByIdPrivate(userId)
        if (!user) {
            throw new Error("User not found")
        }

        const isValidPassword = verifyPassword({
            candidatePassword: oldPassword,
            salt: user.salt,
            hash: user.password,
        })
        if (!isValidPassword) {
            throw new Error("Invalid password")
        }

        const { hash, salt } = hashPassword(newPassword)
        const updatedUser = await UserRepository.UpdatePassword(userId, hash, salt)

        return updatedUser
    }

    static async seed() {
        const permissionNames = [
            'ADMIN_UNIT',
            'LEMBAGA',
        ]

        const superAdminAccount = await UserService.Register({
            username: 'superadmin',
            email: 'superadmin@mail.com',
            password: 'admin123',
        })

        const permissions = await Promise.all(
            (permissionNames ?? []).map(async (permissionName) => {
                return await db.permission.upsert({
                    where: { name: permissionName },
                    update: {},
                    create: { name: permissionName },
                })
            })
        )

        const superAdminRole = await db.role.upsert({
            where: {
                name: 'Super Admin'
            },
            update: {},
            create: {
                name: 'Super Admin',
                permissions: {
                    connect: [...permissions]
                }
            },
        })

        const updatedSuperAdmin = await db.user.update({
            where: {
                id: superAdminAccount.id
            },
            data: {
                roleId: superAdminRole.id
            }
        })

        return updatedSuperAdmin;
    }

    static async deleteUser(id: string) {
        const user = await UserRepository.Delete(id)
        if (!user) {
            throw new Error("User not found")
        }

        return user
    }

    static async connectUserUnitAndSubUnit(userId: string, unitIds: string[]) {
        const user = await UserRepository.FindById(userId);
        if (!user) {
            throw new Error("User not found");
        }

        await UserRepository.ConnectUnitAndSubUnit(userId, unitIds);
    }


    static async disconnectUserUnitAndSubUnit(userId: string, unitIds: string[]) {
        const user = await UserRepository.FindById(userId);
        if (!user) {
            throw new Error("User not found");
        }

        await UserRepository.DisconnectUnitAndSubUnit(userId, unitIds);
    }
}

export default UserService;