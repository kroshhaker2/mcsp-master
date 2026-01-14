import { describe, expect, test } from 'vitest';

import { compare, hash } from './crypt.js';

describe('crypt', () => {
    describe('hash', () => {
        test('дано: строка, ожидается: возврат хешированной строки', async () => {
            const text = 'password123';

            const hashed = await hash(text);

            expect(hashed).toBeDefined();
            expect(hashed).not.toBe(text);
            expect(hashed.length).toBeGreaterThan(0);
        });
    });

    describe('compare', () => {
        test('дано: правильный пароль и хеш, ожидается: возврат true', async () => {
            const text = 'password123';
            const hashed = await hash(text);

            const result = await compare(text, hashed);

            expect(result).toBe(true);
        });

        test('дано: неправильный пароль и хеш, ожидается: возврат false', async () => {
            const text = 'password123';
            const wrongText = 'wrongpassword';
            const hashed = await hash(text);

            const result = await compare(wrongText, hashed);

            expect(result).toBe(false);
        });
    });
});
