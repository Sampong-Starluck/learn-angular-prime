export interface LoginResponse {
    token: string;
    expireIn: number;
    refreshToken: string | null
}
