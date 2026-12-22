
import Consultation from './consultation.model.js';
import baseError from '../../../error/base.error.js';
import httpContext from 'express-http-context';
import mongoose from 'mongoose';

class consultationRepository{
    
    async addConsultation(req){
        try {
            const loginDetails = httpContext.get("loginDetails");

            const addData ={
                ...req,
              //  addedBy:  new mongoose.Types.ObjectId(loginDetails.loginId),
               // modifiedBy: new mongoose.Types.ObjectId(loginDetails.loginId)
            }

            const insertQuery = await Consultation.create(addData);

            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async editConsultation(req){
            try {
                const loginDetails = httpContext.get("loginDetails");
                const {id,...data} = req;
                const filter = {
                    _id: new mongoose.Types.ObjectId(id)
                }
                const updateData ={
                    ...data,
                }
    
                const updateQuery = await Consultation.updateOne(filter,{$set:updateData});
                return true;
            } catch (error) {
                throw new baseError(500,error);
            }
        }

}

export default new consultationRepository();