import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserDto } from './dtos/UserDto';
import type { Request, Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(
    @Body() userDto: UserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const {
      accessToken,
      refreshToken,
      accessTokenExpireMin,
      refreshTokenExpireMin,
    } = await this.authService.login(userDto);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      path: '/',
      maxAge: refreshTokenExpireMin * 60 * 1000, // 1일
    });

    const tokenType = 'Bearer ';
    return { accessToken, accessTokenExpireMin, tokenType };
  }

  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const oldRefreshToken = req.cookies['refreshToken'];

    const result = await this.authService.refresh(oldRefreshToken);

    // 새로운 리프레시 토큰이 발급된 경우(조건 충족 시) 쿠키 업데이트
    if (result.refreshToken) {
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        path: '/',
        maxAge: result.refreshTokenExpireMin * 60 * 1000,
      });
    }

    const tokenType = 'Bearer ';
    return {
      accessToken: result.accessToken,
      accessTokenExpireMin: result.accessTokenExpireMin,
      tokenType,
    };
  }
}
