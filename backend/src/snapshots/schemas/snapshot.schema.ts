import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Document } from "mongoose";

@Schema({ timestamps: true })
export class Snapshot extends Document {
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true, index: true })
    siteId: mongoose.Types.ObjectId;

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true })
    userId: mongoose.Types.ObjectId;

    @Prop({ required: true, default: () => new Date() })
    startedAt: Date;

    @Prop()
    finishedAt?: Date;

    @Prop({ enum: ['running', 'completed', 'failed'], default: 'running' })
    status: string;

    @Prop({ default: 0 })
    pagesVisited: number;

    @Prop()
    errorMessage?: string;
}

export const SnapshotSchema = SchemaFactory.createForClass(Snapshot);