import {
  Controller,
  Post,
  UseGuards,
  Request,
  Body,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { LocalAuthGuard } from '../guards/local.guard';
import { AuthService } from '../auth.service';
import { RefreshAccessTokenRequestDto } from '../dtos/refresh-access-token-request.dto';
import ResponseDto from '../../../constants/response.dto';
import { Message } from '../../../constants/message';
import { Public } from '../../../decorators/public.decorator';
import { RegisterRequestDto } from '../dtos/register-request.dto';

@Controller('auth')
@Public()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('/login')
  async login(@Request() req: any) {
    if (req.user.role !== 'USER') {
      // Return 404 to hide the fact that the user exists but is an admin
      throw new NotFoundException(Message.USER_NOT_FOUND(req.user.email));
    }

    return ResponseDto.success(
      await this.authService.login(req.user),
      Message.LOGIN_SUCCESSFULLY,
    );
  }

  @Post('/refresh-token')
  async refreshAccessToken(@Body() body: RefreshAccessTokenRequestDto) {
    try {
      const result = await this.authService.refreshAccessToken(body);

      // Verify that the user has USER role
      if (result.user.role !== 'USER') {
        throw new ForbiddenException(Message.UNAUTHORIZED);
      }

      return ResponseDto.successDefault(result);
    } catch (error) {
      throw error;
    }
  }

  @Post('/register')
  async register(@Body() registerRequestDto: RegisterRequestDto) {
    await this.authService.register(registerRequestDto);
    return ResponseDto.successWithoutData(Message.REGISTER_SUCCESSFULLY);
  }
}
