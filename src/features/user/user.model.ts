import { prisma } from '~/database.js';
import type { Prisma, User } from '~/generated/prisma/index.js';

/* CREATE */

export async function createUser(user: Prisma.UserCreateInput) {
    return prisma.user.create({ data: user });
}

/* READ */

export async function getUserById(id: User['id']) {
    return prisma.user.findUnique({ where: { id } });
}

export async function getUserByEmail(email: User['email']) {
    return prisma.user.findUnique({ where: { email } });
}

export async function getUsers({
    page = 1,
    pageSize = 10,
}: {
    page?: number;
    pageSize?: number;
}) {
    const skip = (page - 1) * pageSize;
    return prisma.user.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
    });
}

/* UPDATE */

export async function updateUserById({
    id,
    data,
}: {
    id: User['id'];
    data: Prisma.UserUpdateInput;
}) {
    return prisma.user.update({ where: { id }, data });
}

/* DELETE */

export async function deleteUserById(id: User['id']) {
    return prisma.user.delete({ where: { id } });
}
