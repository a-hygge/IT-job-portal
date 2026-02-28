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
import { Role } from '@prisma/client';

@Controller('admin/auth')
@Public()
export class AdminAuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post('/login')
  async login(@Request() req: any) {
    // Verify that the user has admin role
    if (
      req.user.role !== Role.ADMIN &&
      req.user.role !== Role.COMPANY_ADMIN &&
      req.user.role !== Role.COMPANY_HR
    ) {
      // Return 404 to hide the fact that the user exists but is not an admin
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

      // Verify that the user has admin role
      if (
        result.user.role !== Role.ADMIN &&
        result.user.role !== Role.COMPANY_ADMIN &&
        result.user.role !== Role.COMPANY_HR
      ) {
        throw new ForbiddenException(Message.UNAUTHORIZED);
      }

      return ResponseDto.successDefault(result);
    } catch (error) {
      throw error;
    }
  }
}
