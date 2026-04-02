import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Role } from '../../auth/roles.enum';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  // Thay vì Number ID, MongoDB sử dụng mặc định chuỗi ObjectId _id
  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true })
  password: string;

  @Prop({ type: [String], enum: Role, default: [Role.Member] })
  roles: string[];
}

export const UserSchema = SchemaFactory.createForClass(User);
