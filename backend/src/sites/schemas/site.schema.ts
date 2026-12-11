import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

@Schema()
export class Site extends Document {
  @Prop()
  name: string;

  @Prop()
  url: string;

  @Prop()
  depthLevel: number;

  @Prop()
  captureFrequency: number;

  @Prop()
  documentExtractor: string;

  // Este atributo es opcional
  @Prop({ required: false })
  pageResolver?: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  userId: string; 

  @Prop({ default: null })
  lastCrawledAt?: Date;

  @Prop({ enum: ['idle', 'running', 'error'], default: 'idle' })
  crawlStatus: string;
}

export const SiteSchema = SchemaFactory.createForClass(Site);