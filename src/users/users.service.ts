import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { Role } from '../auth/roles.enum';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(createUserDto: CreateUserDto): Promise<any> {
    const existingUser = await this.userModel.findOne({ username: createUserDto.username });
    if (existingUser) {
      throw new ConflictException('Username is already taken');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    
    // Tạo tài khoản Member mặc định, trừ khi có logic Admin seed
    const isFirstUser = (await this.userModel.countDocuments()) === 0;
    const roles = isFirstUser ? [Role.Admin] : [Role.Member]; // Tự động cho User đầu tiên là Admin để dễ test

    const createdUser = new this.userModel({
      username: createUserDto.username,
      password: hashedPassword,
      roles: roles,
    });

    const user = await createdUser.save();
    
    // Loại bỏ password trước khi trả về để bảo mật
    const userResult = user.toObject() as any;
    delete userResult.password;
    
    return userResult;
  }

  async findAll(): Promise<any[]> {
    return this.userModel.find().select('-password').exec();
  }

  async findOne(id: string): Promise<any> {
    const user = await this.userModel.findById(id).select('-password').exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByUsername(username: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ username }).exec();
  }
}
