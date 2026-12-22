import AdminAuthRepository from "./auth.repository.js";
import baseError from "../../../error/base.error.js";
import jwt from "jsonwebtoken";
class AdminAuthService {
    async addAdmin(req) {
        try {
            const addAdmin = AdminAuthRepository.addAdmin(req);
            if (addAdmin) {
                return true;
            } else {
                return false;
            }
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async login(email) {
        try {
            const login = AdminAuthRepository.login(email);
            return login;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async generatetoken(payload) {
        try {
            const token = jwt.sign(payload, process.env.JWT_SECRET);
            return token;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async addToken(req){
        try {
            const addToken = AdminAuthRepository.addToken(req);
            if(addToken){
                return true;
            }
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async adminProfile(req){
        try {
            const profile = AdminAuthRepository.adminProfile(req);
            return profile;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new AdminAuthService();
