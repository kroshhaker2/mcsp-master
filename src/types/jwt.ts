export interface AccessTokenPayload {
    sub: string;
    sid: string;
    iat: number;
    exp: number;
    role: "USER" | "ADMIN";
}

export interface RefreshTokenPayload {
    sub: string;
    sid: string;
}
