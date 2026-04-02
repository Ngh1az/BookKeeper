import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    // 1. Tìm user theo username
    const user = await this.usersService.findByUsername(loginDto.username);
    if (!user) {
      throw new UnauthorizedException('Sai tài khoản hoặc mật khẩu');
    }

    // 2. So sánh password bằng bcrypt (Hash đã lưu DB với Text thô gửi lên)
    const isMatch = await bcrypt.compare(loginDto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Sai tài khoản hoặc mật khẩu');
    }

    // 3. Create Payload cho JWT (bắt buộc bao gồm 'sub', 'username', 'roles')
    const payload = {
      sub: user._id, // User id từ Mongodb
      username: user.username,
      roles: user.roles,
    };

    // Trả về token và không trả về password
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
