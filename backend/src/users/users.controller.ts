import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { SitesService } from '../sites/sites.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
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
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  isEmailBeingUsed(@Param('email') email: string, @Req() req: any) {
    return this.usersService.isEmailBeingUsed(email, req.user.sub);
  }

  @Get(':userId/sites')
  @ApiOperation({ summary: 'Obtener los sitios que hayan sido creados por un usuario.' })
  findOneByUserId(@Param('userId') userId: string) {
    return this.sitesService.findByUserId(userId);
  }

  @Patch(':id/api-key')
  @ApiOperation({ summary: 'Generar o renovar el API Key de un usuario.' })
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  regenerateApiKey(@Param('id') id: string, @Req() req: any) {
    return this.usersService.regenerateApiKey(id, req.user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un usuario específico por su id.' })
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.usersService.findOne(id, req.user.sub);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modificar la información de un usuario específico por medio de su id.'})
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto, @Req() req: any) {
    return this.usersService.update(id, updateUserDto, req.user.sub);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un usuario específico por medio de su id.' })
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  remove(@Param('id') id: string, @Req() req: any) {
    return this.usersService.remove(id, req.user.sub);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo usuario.' })
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  create(@Body() createUserDto: CreateUserDto, @Req() req: any) {
    return this.usersService.create(createUserDto, req.user.sub);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los usuarios creados.' })
  findAll() {
    return this.usersService.findAll();
  }
}
