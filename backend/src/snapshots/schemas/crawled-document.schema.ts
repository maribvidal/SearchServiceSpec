import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

@Schema({ timestamps: true })
export class CrawledDocument extends Document {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Snapshot', required: true, index: true })
  snapshotId: mongoose.Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true, index: true })
  siteId: mongoose.Types.ObjectId;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true })
  userId: mongoose.Types.ObjectId;

  @Prop({ required: true })
  url: string;

  @Prop({ default: '' })
  name: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ type: mongoose.Schema.Types.Mixed, required: true })
  data: Record<string, any>;

  // Texto plano concatenado para el índice de búsqueda
  @Prop({ default: '' })
  searchableText: string;
}

export const CrawledDocumentSchema = SchemaFactory.createForClass(CrawledDocument);

// Índice de texto completo de MongoDB ($text)
CrawledDocumentSchema.index({
  name: 'text',
  description: 'text',
  searchableText: 'text',
});