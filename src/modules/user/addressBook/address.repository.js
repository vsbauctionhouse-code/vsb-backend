import UserAddress from './address.model.js';
import baseError from '../../../error/base.error.js';
import httpContext from 'express-http-context';
import mongoose from 'mongoose';

class addressRepository {

    // async addAddress(req){
    //     try {
    //         const loginDetails = httpContext.get("loginDetails");

    //         const addData ={
    //             ...req,
    //             userId: new mongoose.Types.ObjectId(loginDetails.loginId),
    //             addedBy:  new mongoose.Types.ObjectId(loginDetails.loginId),
    //             modifiedBy: new mongoose.Types.ObjectId(loginDetails.loginId)
    //         }



    //         const insertQuery = await UserAddress.create(addData);

    //         return true;
    //     } catch (error) {
    //         throw new baseError(500,error);
    //     }
    // }

    async addAddress(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            const userId = new mongoose.Types.ObjectId(loginDetails.loginId);

            // Check whether user has already added an address
            const existingAddress = await UserAddress.findOne({
                userId
            }).lean();

            let addressFor = req.addressFor;

            // First address will automatically be Billing
            if (!existingAddress) {
                addressFor = "Billing";
            } else {
                // Check whether Billing address already exists
                const existingBillingAddress = await UserAddress.findOne({
                    userId,
                    addressFor: "Billing"
                }).lean();

                if (addressFor === "Billing" && existingBillingAddress) {
                    throw new baseError(400, "Billing address already exists");
                }

                // Default subsequent addresses to Shipping
                addressFor = addressFor;
            }

            const addData = {
                ...req,
                addressFor,
                userId,
                addedBy: userId,
                modifiedBy: userId
            };

            await UserAddress.create(addData);

            return true;

        } catch (error) {
            console.log('error', error)
            throw error;
        }
    }

    // async addAddress(req) {
    //     try {
    //         const loginDetails = httpContext.get("loginDetails");
    //         const userId = new mongoose.Types.ObjectId(loginDetails.loginId);

    //         // Check if Billing address already exists
    //         if (req.addressFor === "Billing") {

    //             const existingBillingAddress = await UserAddress.findOne({
    //                 userId,
    //                 addressFor: "Billing"
    //             });

    //             if (existingBillingAddress) {
    //                 throw new baseError(400, "Billing address already exists. You cannot add another billing address.");
    //             }
    //         }

    //         const addData = {
    //             ...req,
    //             userId,
    //             addedBy: userId,
    //             modifiedBy: userId
    //         };

    //         await UserAddress.create(addData);

    //         return true;

    //     } catch (error) {
    //         console.log("Error in addAddress:", error);
    //         if (error instanceof BadRequestError) throw error;
    //         throw new baseError(500, error);
    //     }
    // }

    async getAddress(req) {
    try {
        const loginDetails = httpContext.get("loginDetails");

        const filter = {
            userId: new mongoose.Types.ObjectId(loginDetails.loginId)
        };

        const address = await UserAddress.find(filter)
            .select("addressLine1 addressLine2 locality pincode addressType isPrimary isActive coordinates addressFor")
            .lean();

        const billingAddress = address.find(item => item.addressFor === "Billing") || null;

        const otherAddresses = address.filter(item => item.addressFor !== "Billing");

        return {
            billingAddress,
            addresses: otherAddresses
        };

    } catch (error) {
        throw new baseError(500, error);
    }
}

    // async getAddress(req) {
    //     try {
    //         const loginDetails = httpContext.get("loginDetails");

    //         const filter = {
    //             userId: new mongoose.Types.ObjectId(loginDetails.loginId)
    //         }
    //         console.log(filter)
    //         const address = await UserAddress.find(filter)
    //             .select("addressLine1 addressLine2 locality pincode addressType isPrimary isActive coordinates addressFor ")
        
    //             .lean();
    //         console.log(address)
    //         return address;
    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }



    // async editAddress(req) {
    //     try {
    //         const loginDetails = httpContext.get("loginDetails");
    //         const { id, ...data } = req;
    //         const filter = {
    //             _id: new mongoose.Types.ObjectId(id)
    //         }
    //         const updateData = {
    //             ...data,
    //             modifiedBy: new mongoose.Types.ObjectId(loginDetails.loginId)
    //         }


    //         const updateQuery = await UserAddress.updateOne(filter, { $set: updateData });
    //         return true;
    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }

    async editAddress(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            const { id, ...data } = req;

            const userId = new mongoose.Types.ObjectId(loginDetails.loginId);

            // Check whether address exists for logged-in user
            const existingAddress = await UserAddress.findOne({
                _id: new mongoose.Types.ObjectId(id),
                userId,
                isActive: true
            }).lean();

            if (!existingAddress) {
                throw new baseError(404, "Address not found");
            }

            // Check if user is changing address to Billing
            if (data.addressFor === "Billing" && existingAddress.addressFor !== "Billing") {

                const existingBillingAddress = await UserAddress.findOne({
                    userId,
                    addressFor: "Billing",
                    isActive: true,
                    _id: { $ne: existingAddress._id }
                }).lean();

                if (existingBillingAddress) {
                    throw new baseError(400, "Billing address already exists");
                }
            }

            const updateData = {
                ...data,
                modifiedBy: userId
            };

            await UserAddress.updateOne(
                {
                    _id: existingAddress._id,
                    userId
                },
                {
                    $set: updateData
                }
            );

            return true;

        } catch (error) {
            throw error;
        }
    }



    async deleteAddress(req) {
        try {
            const filter = {
                _id: new mongoose.Types.ObjectId(req.id)
            }
            console.log(filter);
            const deleteQuery = await UserAddress.deleteOne(filter);
            return true;

        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new addressRepository();