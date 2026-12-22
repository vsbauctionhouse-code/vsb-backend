import Seller from './seller.model.js';
import baseError from '../../../error/base.error.js';
import httpContext from 'express-http-context';
import mongoose from 'mongoose';

class sellerRepository {

    async addSeller(req) {
        try {

            const loginDetails = httpContext.get('loginDetails');
            const addData = {
                ...req,
                addedBy: new mongoose.Types.ObjectId(loginDetails._id),
                modifiedBy: new mongoose.Types.ObjectId(loginDetails._id)
            }

            const insertQuery = await Seller.create(addData);

            return true;
        } catch (error) {
            throw new baseError(200, error);
        }
    }

    async getAllSeller(req) {
        try {

            const filter = {
                isActive: true
            };
            if(req.searchData){
                filter.sellerName = {
                    $regex:req.searchData,
                    $options:"i"
                }
            }

            const getSellers = await Seller.find(filter).lean();
            return getSellers;
        } catch (error) {
            throw new baseError(200, error);
        }
    }

    async updateSellerStatus(req) {
        try {
            console.log(req._id)
            const filter = {
                _id: new mongoose.Types.ObjectId(req._id)
            }

            const updateData = {
                isActive: req.status
            }

            const updateQuery = await Seller.findByIdAndUpdate(filter, updateData);
            return true;
        } catch (error) {
            throw new baseError(200, error);
        }
    }

    async updateSeller(req) {
        try {

            const { id, ...updateData } = req;
            const filter = {
                _id: new mongoose.Types.ObjectId(id)
            }
            const updateQuery = await Seller.findByIdAndUpdate(filter, updateData);
            return true;

        } catch (error) {
            throw new baseError(200, error);
        }
    }

    async deleteSeller(req){
        try {
            const filter = {
                _id: new mongoose.Types.ObjectId(req.sellerId)
            }
            const update = {
                isActive:false
            }
            const deleteSeller = await Seller.deleteOne(filter,update);
            return true;
        } catch (error) {
            throw new baseError(200, error);
        }
    }
}

export default new sellerRepository();
