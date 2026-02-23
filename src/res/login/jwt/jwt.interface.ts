export interface JwtPayload {
  sub: string; // 보통 유저 ID (subject)
  username: string; // 유저 이름
  iat?: number; // 발행 시간 (issued at)
  exp?: number; // 만료 시간 (expiration)
}
