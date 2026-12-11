import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './schemas/user.schema';
import { UpdateUserDto } from './dto/update-user.dto';
import { randomUUID } from 'crypto';
import { NotFoundException } from '@nestjs/common';

@Injectable()
export class UsersService {
  // Esto sirve para poder manipular la base de datos de MongoDB
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}
  
  create(createUserDto: CreateUserDto) {
    const createdUser = new this.userModel(createUserDto);
    // Guardar el usuario creado por medio de Swagger en MongoDB
    return createdUser.save();
  }

  findAll() {
    return this.userModel.find().exec();
  }

  findOne(id: string) {
    return this.userModel.findById(id).exec();
  }

  isEmailBeingUsed(email: string) {
    return this.userModel.exists({ email: email }).exec();
  }

  update(id: string, updateUserDto: UpdateUserDto) {
    return this.userModel.findByIdAndUpdate(id, updateUserDto, { returnDocument: 'after' }).exec();
  }

  remove(id: string) {
    return this.userModel.findByIdAndDelete(id).exec();
  }

  async regenerateApiKey(userId: string) {
    const newApiKey = randomUUID();

    const updatedUser = await this.userModel.findByIdAndUpdate(
      userId, 
      { apiKey: newApiKey },
      { returnDocument: 'after' },
    ).exec()

    if (!updatedUser) {
      throw new NotFoundException(`No se encontró un usuario con el id ${userId}`);
    }

    return { apiKey: updatedUser.apiKey };
  }
}
