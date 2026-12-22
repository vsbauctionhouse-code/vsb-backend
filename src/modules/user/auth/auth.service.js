import userAuthRepository from './auth.repository.js';
import baseError from '../../../error/base.error.js';
import jwt from 'jsonwebtoken';

class userAuthService{
    
    async signup(req){
        try {
            const signup = await userAuthRepository.signup(req);
            return signup;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async isUserExist(req){
        try {
            const isExist = await userAuthRepository.isUserExist(req);
            console.log(isExist)
            return isExist;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async addToken(req){
        try {
            await userAuthRepository.addToken(req);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async getUser(req){
        try {
            const user = await userAuthRepository.getUser(req);
            return user;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async generateToken(payload){
        try {
            const token = jwt.sign(payload,process.env.JWT_SECRET);
            return token;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async login(req){
        try {
            const login = userAuthRepository.login(req);
            return login;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

}

export default new userAuthService()