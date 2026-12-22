import ListDetail from "./listingDetail.model.js";
import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import httpContext from "express-http-context";

class listingDetailRepository{
    
    async addListingDetails(req){
        try {
            const loginDetails = httpContext.get("loginDetails");
            const addData = {
                ...req,
                addedBy: new mongoose.Types.ObjectId(loginDetails._id),
                modifiedBy:new mongoose.Types.ObjectId(loginDetails._id)
            }
            const insertQuery = await ListDetail.create(addData);
            return true;
        } catch (error) {
            throw new baseError(500,error)
        }
    }

    async getListingDetails(req){
        try {
           const data = ListDetail.findOne().lean();
           return data; 
        } catch (error) {
            throw new baseError(500,error)
        }
    }

    async updateListingDetails(req){
        try {
            const loginDetails = httpContext.get("loginDetails");
            const updateData = {
                ...req,
                modifiedBy:new mongoose.Types.ObjectId(loginDetails._id)
            }
            const updateQuery  = await ListDetail.updateOne({},{$set:updateData})
            return true;
        } catch (error) {
            throw new baseError(500,error)
        }
    }
}

export default new listingDetailRepository();