import GeneralSetting from "./generalSetting.model.js";
import baseError from "../../../error/base.error.js";
import httpContext from "express-http-context";
import mongoose from "mongoose";

class generalSettingRepository{

    async addGeneralSetting(req){
        try {
            const loginDetails = httpContext.get("loginDetails")
            const addData = {
                ...req,
                addedBy: new mongoose.Types.ObjectId(loginDetails._id),
                modifiedBy:new mongoose.Types.ObjectId(loginDetails._id)
            }
            const insertQuery = await GeneralSetting.create(addData);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async getGeneralSetting(req){
        try {
            const generalSetting = await GeneralSetting.findOne().lean();
            return generalSetting;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async updateGeneralSetting(req){
        try {
            const loginDetails = httpContext.get("loginDetails")
            const updateData = {
                ...req,
                addedBy: new mongoose.Types.ObjectId(loginDetails._id),
                modifiedBy:new mongoose.Types.ObjectId(loginDetails._id),
                modifiedDate: Date.now()
            }

            const updateQuery = await GeneralSetting.updateOne({},updateData);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}


export default new generalSettingRepository();