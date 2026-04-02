import { Controller, Post, Body, Get, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Public } from './decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public() // Bỏ qua AuthGuard cho route này (vì đăng nhập ko cần token)
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('profile')
  getProfile(@Request() req: any) {
    // req.user được gán từ JWT bên trong thư mục AuthGuard sau khi Validate thành công
    return req.user;
  }
}
