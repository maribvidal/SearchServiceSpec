import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../schemas/user.schema';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException('Falta el header Authorization con tu API Key.');
    }

    // Acepta tanto "Authorization: <uuid>" como "Authorization: Bearer <uuid>"
    const apiKey = authHeader.replace(/^Bearer\s+/i, '').trim();

    const user = await this.userModel.findOne({ apiKey }).exec();
    if (!user) {
      throw new UnauthorizedException('API Key inválida.');
    }

    request.user = user;
    return true;
  }
}
