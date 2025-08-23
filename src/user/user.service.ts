/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, userDocument } from './user.schema';
import { HashService } from 'src/common/hash.service';

@Injectable()
export class UserService {
    constructor(
        @InjectModel(User.name) private userModel: Model<userDocument>,
        private readonly hashService: HashService,
    ) {}

    async create(user: Partial<User>): Promise<User>{

        const existUser = await this.userModel.findOne({ 
            $or: [{ name: user.name }, { email: user.email }] 
        }).exec()

        if (existUser) {
            throw new BadRequestException('Nama sudah terdaftar')
        }

        const hashedPw = await this.hashService.hash(user.password ?? 'password')

        const dataCreate = {
            ...user,
            password: hashedPw
        }

        const newUser = new this.userModel(dataCreate)
        return newUser.save()
    }

    async findAll(): Promise<User[]> {
        return this.userModel.find().exec()
    }

    async findOne(id: string): Promise<User> {
        const user = await this.userModel.findById(id).exec()
        if (!user) throw new NotFoundException('User not found')
        return user
    }

    async update(id: string, updateData: Partial<User>): Promise<User> {
        const existUser = await this.userModel.findOne({ 
            $or: [{ name: updateData.name }, { email: updateData.email }],
            _id: { $ne: id }
        }).exec()

        if (existUser) {
            throw new BadRequestException('Nama atau email sudah terdaftar')
        }

        const updated = await this.userModel.findByIdAndUpdate(id, updateData, {
            new: true,
        }).exec()

        if (!updated) throw new NotFoundException('User not found');
        return updated
    }

    async delete(id:string): Promise<{ message: string }> {
        const result = await this.userModel.findByIdAndDelete(id).exec();
        if (!result) throw new NotFoundException('User Not Found')
        return ({message: 'User berhasil dihapus'})
    }
}
