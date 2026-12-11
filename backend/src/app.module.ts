import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { SitesModule } from './sites/sites.module';
import { MongooseModule } from '@nestjs/mongoose'
import { SnapshotsModule } from './snapshots/snapshots.module';

@Module({
  imports: [
    UsersModule, 
    SitesModule,
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_CONNECTION'),
      }),
      inject: [ConfigService],
    }),
    SnapshotsModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
