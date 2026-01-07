import { prisma } from '~/database.js';
import type { Prisma, User } from '~/generated/prisma/index.js';

/* CREATE */

export async function saveUserToDatabase(
    user: Prisma.UserCreateInput,
) {
    return prisma.user.create({ data: user });
}

/* READ */

export async function retrieveUserFromDatabaseById(
    id: User['id'],
) {
    return prisma.user.findUnique({ where: { id } });
}

export async function retrieveUserFromDatabaseByEmail(
    email: User['email'],
) {
    return prisma.user.findUnique({ where: { email } });
}

export async function retrieveUserFromDatabaseByUsername(
    username: User['username'],
) {
    return prisma.user.findUnique({ where: { username } });
}

export async function retrieveManyUserFromDatabase(
    {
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

export async function updateUserInDatabaseById(
    {
        id,
        data,
    }: {
    id: User['id'];
    data: Prisma.UserUpdateInput;
}) {
    return prisma.user.update({ where: { id }, data });
}

/* DELETE */

export async function deleteUserFromDatabaseById(id: User['id']) {
    return prisma.user.delete({ where: { id } });
}