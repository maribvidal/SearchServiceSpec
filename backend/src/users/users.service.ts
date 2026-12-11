import { ForbiddenException, Injectable } from '@nestjs/common';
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
  
  create(createUserDto: CreateUserDto, auth0Id: string) {
    const createdUser = new this.userModel({ ...createUserDto, auth0Id });
    // Guardar el usuario creado por medio de Swagger en MongoDB
    return createdUser.save();
  }

  async verifySelf(targetUserId: string, auth0Id: string): Promise<User> {
    const currentUser = await this.userModel.findOne({ auth0Id }).exec();
    if (!currentUser) {
      throw new ForbiddenException('Usuario no registrado.');
    }

    if (currentUser._id.toString() !== targetUserId) {
      throw new ForbiddenException('No tenés permiso para operar sobre otro usuario.');
    }

    return currentUser;
  }

  async isEmailBeingUsed(email: string, auth0Id: string) {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) return null;

    // Si el usuario ya existía de pruebas anteriores sin auth0Id, lo vinculamos ahora
    if (!user.auth0Id) {
      user.auth0Id = auth0Id;
      await user.save();
    }

    return { _id: user._id };
  }

  findAll() {
    return this.userModel.find().exec();
  }

  async findOne(id: string, auth0Id: string) {
    await this.verifySelf(id, auth0Id);
    return this.userModel.findById(id).exec();
  }

  async update(id: string, updateUserDto: UpdateUserDto, auth0Id: string) {
    await this.verifySelf(id, auth0Id);
    return this.userModel.findByIdAndUpdate(id, updateUserDto, { returnDocument: 'after' }).exec();
  }

  async remove(id: string, auth0Id: string) {
    await this.verifySelf(id, auth0Id);
    return this.userModel.findByIdAndDelete(id).exec();
  }

  async regenerateApiKey(userId: string, auth0Id: string) {
    await this.verifySelf(userId, auth0Id);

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
