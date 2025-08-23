/* eslint-disable prettier/prettier */
import * as argon2 from 'argon2'
import { Injectable } from '@nestjs/common'

@Injectable()
export class HashService {
    async hash(password: string): Promise<string> {
        return await argon2.hash(password)
    }

    async verify(hashed: string, plain: string): Promise<boolean> {
        return await argon2.verify(hashed, plain)
    }
}
