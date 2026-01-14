import { faker } from '@faker-js/faker';
import { createId } from '@paralleldrive/cuid2';

import type { User } from '~/generated/prisma/index.js';
import type { Factory } from '~/types/factory';

export const createFakeUser: Factory<User> = ({
    id = createId(),
    email = faker.internet.email(),
    hashedPassword = faker.string.uuid(),
    updatedAt = faker.date.recent({ days: 10 }),
    createdAt = faker.date.past({ years: 3, refDate: updatedAt }),
} = {}) => {
    return { id, email, hashedPassword, updatedAt, createdAt };
};
