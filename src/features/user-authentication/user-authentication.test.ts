import 'dotenv/config';

import { createId } from '@paralleldrive/cuid2';
import request from 'supertest';
import { describe, expect, onTestFinished, test } from 'vitest';

import { buildApp } from '~/app.js';
import { hash } from '~/utils/crypt';

import { createFakeUser } from '../user/user.factories';
import { createUser, deleteUserById, getUserByEmail } from '../user/user.model.js';

async function setup({ password = 'password' }: { password?: string } = {}) {
    const app = buildApp();

    const user = await createUser(
        createFakeUser({
            hashedPassword: await hash(password),
        }),
    );

    onTestFinished(async () => {
        await deleteUserById(user.id);
    });

    return { app, user };
}

describe('/api/v1/auth/login', () => {
    test('дано: валидные данные существующего пользователя, ожидается: возврат статуса 200 и установка JWT куки', async () => {
        const password = createId();
        const { app, user } = await setup({ password });

        const actual = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: user.email, password })
            .expect(200);

        expect(actual.body).toEqual({ message: 'Logged in successfully' });

        const cookies = actual.headers['set-cookie'] as unknown as string[];

        expect(cookies).toBeDefined();

        const hasAccessToken = cookies.some(c => c.startsWith('access_token='));

        const hasRefreshToken = cookies.some(c => c.startsWith('refresh_token='));

        expect(hasAccessToken).toBe(true);
        expect(hasRefreshToken).toBe(true);
    });

    test('дано: валидные данные несуществующего пользователя, ожидается: возврат статуса 401', async () => {
        const { app } = await setup();

        const { body: actual } = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: 'non-existing@test.com', password: 'password' })
            .expect(401);
        const expected = { message: 'Invalid credentials' };

        expect(actual).toEqual(expected);
    });

    test('дано: валидный email, но неверный пароль существующего пользователя, ожидается: возврат статуса 401', async () => {
        const { app, user } = await setup();

        const actual = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: user.email, password: 'invalid password' })
            .expect(401);

        expect(actual.body).toEqual({ message: 'Invalid credentials' });
    });

    test('дано: невалидные данные, ожидается: возврат статуса 400', async () => {
        const { app } = await setup();

        const { body: actual } = await request(app)
            .post('/api/v1/auth/login')
            .send({})
            .expect(400);
        const expected = {
            message: 'Bad Request',
            errors: [
                {
                    code: 'invalid_type',
                    expected: 'string',
                    message: 'Invalid input: expected string, received undefined',
                    path: ['email'],
                },
                {
                    code: 'invalid_type',
                    expected: 'string',
                    message: 'Invalid input: expected string, received undefined',
                    path: ['password'],
                },
            ],
        };

        expect(actual).toEqual(expected);
    });
});

describe('/api/v1/auth/register', () => {
    test('дано: валидные данные для регистрации, ожидается: создание пользователя и возврат статуса 201', async () => {
        const app = buildApp();
        const email = 'test@example.com';
        const password = 'password123';

        const { body: actual } = await request(app)
            .post('/api/v1/auth/register')
            .send({ email, password })
            .expect(201);

        expect(actual).toEqual({ message: 'User registered successfully' });

        const createdUser = await getUserByEmail(email);
        expect(createdUser).toBeDefined();
        expect(createdUser?.email).toEqual(email);

        if (createdUser) {
            await deleteUserById(createdUser.id);
        }
    });

    test('дано: email, который уже существует, ожидается: возврат статуса 409', async () => {
        const password = createId();
        const { app, user } = await setup({ password });

        const { body: actual } = await request(app)
            .post('/api/v1/auth/register')
            .send({ email: user.email, password: 'newpassword123' })
            .expect(409);

        expect(actual).toEqual({ message: 'User already exists' });
    });

    test('дано: невалидные данные для регистрации, ожидается: возврат статуса 400', async () => {
        const app = buildApp();

        const { body: actual } = await request(app)
            .post('/api/v1/auth/register')
            .send({})
            .expect(400);

        expect(actual).toEqual({
            message: 'Bad Request',
            errors: [
                {
                    code: 'invalid_type',
                    expected: 'string',
                    message: 'Invalid input: expected string, received undefined',
                    path: ['email'],
                },
                {
                    code: 'invalid_type',
                    expected: 'string',
                    message: 'Invalid input: expected string, received undefined',
                    path: ['password'],
                },
            ],
        });
    });
});
