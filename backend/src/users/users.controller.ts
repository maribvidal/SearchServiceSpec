import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { SitesService } from '../sites/sites.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApiOperation } from '@nestjs/swagger';
import { Auth0Guard } from '../auth/auth0.guard';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly sitesService: SitesService
  ) {}

  // No sé si este endpoint sea RESTful, consultarle a los profesores luego.
  @Get('/emails/:email')
  @ApiOperation({ summary: 'Revisar si un correo está registrado.' })
  isEmailBeingUsed(@Param('email') email: string) {
    return this.usersService.isEmailBeingUsed(email);
  }

  @Get(':userId/sites')
  @ApiOperation({ summary: 'Obtener los sitios que hayan sido creados por un usuario.' })
  findOneByUserId(@Param('userId') userId: string) {
    return this.sitesService.findByUserId(userId);
  }

  @Patch(':id/api-key')
  @ApiOperation({ summary: 'Generar o renovar el API Key de un usuario.' })
  @UseGuards(Auth0Guard)
  regenerateApiKey(@Param('id') id: string) {
    return this.usersService.regenerateApiKey(id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un usuario específico por su id.' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modificar la información de un usuario específico por medio de su id.'})
  @UseGuards(Auth0Guard)
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un usuario específico por medio de su id.' })
  @UseGuards(Auth0Guard)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo usuario.' })
  @UseGuards(Auth0Guard)
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los usuarios creados.' })
  findAll() {
    return this.usersService.findAll();
  }
}
