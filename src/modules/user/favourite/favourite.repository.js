import UserFavourite from "./favourite.model.js";
import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import httpContext from "express-http-context";

class favouriteRepository {

    async addFavourite(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const addData = {
                ...req,
                userId: new mongoose.Types.ObjectId(loginDetails.loginId),
                addedBy: new mongoose.Types.ObjectId(loginDetails.loginId),
                modified: new mongoose.Types.ObjectId(loginDetails.loginId)
            }
            const insertQuery = await UserFavourite.create(addData);
            return true;
        } catch (error) {
            throw new baseError(500, error)
        }
    }

    async deleteFavourite(req) {
        try {

            const loginDetails = httpContext.get("loginDetails");

            const filter = {
                productId: new mongoose.Types.ObjectId(req.productId),
                userId: new mongoose.Types.ObjectId(loginDetails.loginId)
            };

            await UserFavourite.deleteOne(filter);
            return true;

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // async userFavourites() {
    //     try {

    //         const loginDetails = httpContext.get("loginDetails");

    //         const filter = {
    //             userId: new mongoose.Types.ObjectId(loginDetails.loginId)
    //         };

    //         const favourites = await UserFavourite.find(filter)
    //             .populate({
    //                 path: "productId",
    //                 select: "productName productPhotos sellPrice"
    //             })
    //             .select("productId")
    //             .lean();

    //         return favourites;

    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }
    async userFavourites() {
        try {
            const loginDetails = httpContext.get("loginDetails");

            const userId = new mongoose.Types.ObjectId(loginDetails.loginId);

            // const favourites = await UserFavourite.aggregate([
            //     {
            //         $match: {
            //             userId: userId,
            //             isActive:true,
            //             productId: { $ne: null }
            //         }
            //     },
            //     {
            //         $lookup: {
            //             from: "db_vsb_products",
            //             localField: "productId",
            //             foreignField: "_id",
            //             as: "productId"
            //         }
            //     },
            //     { $unwind: "$productId" },

            //     {
            //         $lookup: {
            //             from: "db_vsb_sellproducts",
            //             let: { productId: "$productId._id" },
            //             pipeline: [
            //                 { $match: { isActive: true } },
            //                 { $unwind: "$productIds" },
            //                 {
            //                     $match: {
            //                         $expr: {
            //                             $eq: ["$productIds.productId", "$$productId"]
            //                         }
            //                     }
            //                 },
            //                 {
            //                     $project: {
            //                         _id: 0,
            //                         isActive: "$productIds.isActive"
            //                     }
            //                 }
            //             ],
            //             as: "activeData"
            //         }
            //     },
            //     {
            //         $project: {
            //             _id: 1,
            //             productId: {
            //                 _id: "$productId._id",
            //                 productName: "$productId.productName",
            //                 productPhotos: "$productId.productPhotos",
            //                 sellPrice: "$productId.sellPrice",
            //                 isActive: {
            //                     $arrayElemAt: ["$activeData.isActive", 0]
            //                 }
            //             }
            //         }
            //     }
            // ]);

            const favourites = await UserFavourite.aggregate([
                {
                    $match: {
                        userId: userId,
                        isActive: true,
                        productId: { $ne: null }
                    }
                },
                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "productId"
                    }
                },
                { $unwind: "$productId" },

                {
                    $match: {
                        "productId.isActive": true
                    }
                },

                {
                    $lookup: {
                        from: "db_vsb_sellproducts",
                        let: { productId: "$productId._id" },
                        pipeline: [
                            { $match: { isActive: true } },
                            { $unwind: "$productIds" },
                            {
                                $match: {
                                    $expr: {
                                        $eq: ["$productIds.productId", "$$productId"]
                                    }
                                }
                            },
                            {
                                $project: {
                                    _id: 0,
                                    isActive: "$productIds.isActive"
                                }
                            }
                        ],
                        as: "activeData"
                    }
                },
                {
                    $project: {
                        _id: 1,
                        productId: {
                            _id: "$productId._id",
                            productName: "$productId.productName",
                            productPhotos: "$productId.productPhotos",
                            sellPrice: "$productId.sellPrice",
                            isActive: {
                                $arrayElemAt: ["$activeData.isActive", 0]
                            }
                        }
                    }
                }
            ]);
            return favourites;

        } catch (error) {
            throw new baseError(500, error);
        }
    }

}

export default new favouriteRepository();
