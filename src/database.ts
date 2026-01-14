import { PrismaPg } from '@prisma/adapter-pg';

import PrismaPkg from './generated/prisma/client';

const { PrismaClient } = PrismaPkg;

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
});

export const prisma: PrismaClient =
    globalForPrisma.prisma ||
    new PrismaClient({
        adapter,
    });

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
}

export default prisma;
