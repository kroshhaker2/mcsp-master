import { prisma } from '~/database.js';
import type { Prisma, Session } from '~/generated/prisma/index.js';

/* CREATE */

export async function createSession(
    session: Prisma.SessionUncheckedCreateInput,
) {
    return prisma.session.create({ data: session });
}

/* READ */

export async function getSessionById(id: Session['id']) {
    return prisma.session.findUnique({ where: { id } });
}

export async function getSessionByUserId(userId: Session['userId']) {
    return prisma.session.findMany({ where: { userId } });
}

/* UPDATE */

export async function updateSessionById({
    id,
    data,
}: {
    id: Session['id'];
    data: Prisma.SessionUpdateInput;
}) {
    return prisma.session.update({ where: { id }, data });
}

/* DELETE */

export async function deleteSessionById(id: Session['id']) {
    return prisma.session.delete({ where: { id } });
}
