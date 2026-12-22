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

  @Get('me')
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener el usuario autenticado actual.' })
  getMe(@Req() req: any) {
    return this.usersService.findMe(req.user.sub);
  }

  @Get(':userId/sites')
  @ApiBearerAuth()
  @UseGuards(Auth0Guard)
  @ApiOperation({ summary: 'Obtener los sitios que hayan sido creados por un usuario.' })
  async findOneByUserId(@Param('userId') userId: string, @Req() req: any) {
    await this.usersService.verifySelf(userId, req.user.sub);
    return this.sitesService.findByUserId(userId);
  }

  @Patch(':id/api-key')
  @ApiOperation({ summary: 'Generar o renovar el API Key de un usuario.' })
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  regenerateApiKey(@Param('id') userId: string, @Req() req: any) {
    return this.usersService.regenerateApiKey(userId, req.user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un usuario específico por su id.' })
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  findOne(@Param('id') userId: string, @Req() req: any) {
    return this.usersService.findOne(userId, req.user.sub);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modificar la información de un usuario específico por medio de su id.'})
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  update(@Param('id') userId: string, @Body() updateUserDto: UpdateUserDto, @Req() req: any) {
    return this.usersService.update(userId, updateUserDto, req.user.sub);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un usuario específico por medio de su id.' })
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  remove(@Param('id') userId: string, @Req() req: any) {
    return this.usersService.remove(userId, req.user.sub);
  }

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo usuario.' })
  @UseGuards(Auth0Guard)
  @ApiBearerAuth()
  create(@Body() createUserDto: CreateUserDto, @Req() req: any) {
    return this.usersService.create(createUserDto, req.user.sub);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(Auth0Guard)
  @ApiOperation({ summary: 'Obtener todos los usuarios creados (sin datos sensibles).' })
  findAll() {
    return this.usersService.findAll();
  }
}
