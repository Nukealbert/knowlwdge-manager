import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
import * as bcrypt from 'bcrypt'
@Injectable()
export class AuthService {
    constructor(
        private userService:UserService,
        private jwtService:JwtService
    ){}
    async signup(email:string, password:string){
        const hashed=await bcrypt.hash(password, 10);
        const alreadyExist= await this.userService.findByEmail(email);
        if(alreadyExist) throw new ConflictException('User with this email already exists');
        const user = await this.userService.createUser(email, hashed);
        return this.signToken(user.id, user.email);
    }
    async login(email:string, password:string){
        const user= await this.userService.findByEmail(email);
        if(!user) throw new UnauthorizedException('Invalid credentials');
        const match = await bcrypt.compare(password, user.password);
        if(!match) throw new UnauthorizedException('Invalid credentials');

        return this.signToken(user.id, user.email);
    }
    private signToken(userId:string, email:string){
        return{
            accessToken:this.jwtService.sign({
                sub:userId,
                email
            })
        }
    }
}
