import bcrypt from 'bcrypt';

export async function hash(text: string): Promise<string> {
    return await bcrypt.hash(text, 12);
}

export async function compare(text: string, hashed: string): Promise<boolean> {
    return await bcrypt.compare(text, hashed);
}
