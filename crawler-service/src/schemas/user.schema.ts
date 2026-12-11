import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { randomUUID } from 'crypto';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ unique: true, default: () => randomUUID() })
  apiKey: string;

  @Prop({ unique: true, sparse: true })
  auth0Id?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);