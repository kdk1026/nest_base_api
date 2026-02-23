import { JwtService } from '@nestjs/jwt';
import { UserDto } from './dtos/UserDto';
import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  async login(userDto: UserDto) {
    if (userDto.username === 'test' && userDto.password === '1234') {
      const payload = { username: userDto.username, sub: 1 };

      const accessExpireMin = 30;
      const refreshExpireMin = 24 * 60;

      const accessToken = this.jwtService.sign(payload, {
        expiresIn: `${accessExpireMin}m`,
      });
      const refreshToken = this.jwtService.sign(payload, {
        expiresIn: `${refreshExpireMin}m`,
      });

      return {
        accessToken,
        refreshToken,
        accessTokenExpireMin: accessExpireMin,
        refreshTokenExpireMin: refreshExpireMin,
      };
    }
    throw new UnauthorizedException('로그인 정보가 올바르지 않습니다.');
  }

  async refresh(token: string) {
    try {
      // 1. 토큰 검증 (만료되었거나 변조되었다면 catch로 이동)
      const payload = this.jwtService.verify(token);

      // 2. 잔여 시간 계산 (단위: 분)
      const currentTime = Math.floor(Date.now() / 1000);
      const remainingMin = Math.floor((payload.exp - currentTime) / 60);

      // 조건: 0분 이하 (이미 위에서 verify로 걸러지지만 안전장치)
      if (remainingMin <= 0) {
        throw new UnauthorizedException('리프레시 토큰이 만료되었습니다.');
      }

      // 3. payload에서 iat, exp 제거 (구조 분해 할당 활용)
      const { iat, exp, ...purePayload } = payload;

      const accessExpireMin = 30;
      const refreshExpireMin = 24 * 60;

      // 새 액세스 토큰 생성
      const accessToken = this.jwtService.sign(purePayload, {
        expiresIn: `${accessExpireMin}m`,
      });

      // 조건: 60분 이하일 때만 리프레시 토큰 갱신, 아니면 ''
      let newRefreshToken = '';

      if (remainingMin <= 60) {
        newRefreshToken = this.jwtService.sign(purePayload, {
          expiresIn: `${refreshExpireMin}m`,
        });
      }

      return {
        accessToken,
        refreshToken: newRefreshToken,
        accessTokenExpireMin: accessExpireMin,
        refreshTokenExpireMin: refreshExpireMin,
      };
    } catch (error) {
      console.error(error);
      throw new UnauthorizedException('유효하지 않은 토큰입니다.');
    }
  }
}
