import AdminRegister from "./auth.model.js";
import baseError from "../../../error/base.error.js"
import mongoose from "mongoose";
import httpContext from "express-http-context";
class AdminAuthRepository {

    //adding admin 
    async addAdmin(req) {
        try {
            const addData = {
                fullName: req?.fullName,
                email: req?.email,
                password: req?.password
            };

            const insertQuery = await AdminRegister.create(addData);

            if (insertQuery) {
                return true;
            }

        } catch (error) {
            throw new baseError(500, error)
        }
    }

    //admin login
    async login(email) {
        try {

            const filter = {
                email: email,
            }
            const searchQuery = await AdminRegister.findOne(filter).lean();

            return searchQuery

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    //admin token adding to database
    async addToken(req) {
        try {
            const filter = {
                _id: new mongoose.Types.ObjectId(req.id)
            }

            const updateData = {
                accessToken: req.token,
                fcmToken:req.fcmToken || null
            }
            const updatequery = await AdminRegister.findByIdAndUpdate(filter, updateData);
            if (updatequery) {
                return true;
            } else {
                return false;
            }
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    //get admin token for authentication
    async getToken(id) {
        try {
            const filter = {
               _id: new mongoose.Types.ObjectId(id)
            }

            const token = await AdminRegister.findById(filter).select('accessToken').lean();
            console.log("token" , token)
            return token.accessToken;
        } catch (error) {
            throw new baseError(500, error);
        }
    }
    async adminProfile(){
        try {
            const loginDetails = httpContext.get("loginDetails");
            const filter = {
                _id:new mongoose.Types.ObjectId(loginDetails._id)
            }
            const profile = await AdminRegister.findOne(filter).select("email fullName").lean();
            return profile;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new AdminAuthRepository();