
import Restoration from './restoration.model.js';
import baseError from '../../../error/base.error.js';
import httpContext from 'express-http-context';
import mongoose from 'mongoose';

class restorationRepository{
    
    async addRestoration(req){
        try {
            const loginDetails = httpContext.get("loginDetails");

            const addData ={
                ...req,
            }

            const insertQuery = await Restoration.create(addData);

            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async editRestoration(req){
            try {
                const loginDetails = httpContext.get("loginDetails");
                const {id,...data} = req;
                const filter = {
                    _id: new mongoose.Types.ObjectId(id)
                }
                const updateData ={
                    ...data,
                }
    
                const updateQuery = await Restoration.updateOne(filter,{$set:updateData});
                return true;
            } catch (error) {
                throw new baseError(500,error);
            }
        }

}

export default new restorationRepository();