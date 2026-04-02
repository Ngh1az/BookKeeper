import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BookDocument = Book & Document;

@Schema({ timestamps: true })
export class Book {
  // Thay vì Number ID, MongoDB sử dụng mặc định chuỗi ObjectId _id
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  author: string;

  @Prop({ required: true })
  category: string;

  @Prop({ default: true })
  available: boolean;
}

export const BookSchema = SchemaFactory.createForClass(Book);
