import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPayload } from './jwt.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly configService: ConfigService) {
    super({
      // 1. 헤더에서 Bearer Token을 추출함
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET')!,
    });
  }

  // 토큰이 유효할 경우 호출됨 (payload는 토큰에 담긴 데이터)
  async validate(payload: JwtPayload) {
    // 여기서 DB를 조회해 유저 존재 여부를 확인할 수도 있지만,
    // DB가 없다면 페이로드를 그대로 반환합니다.
    return { username: payload.username };
  }
}
