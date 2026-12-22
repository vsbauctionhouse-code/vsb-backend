import SellProduct from "./sellProduct.model.js";
import BuyNow from "../../user/buyNow/buyNow.model.js";
import baseError from "../../../error/base.error.js";
import httpContext from "express-http-context";
import mongoose from "mongoose";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";
import Product from "../products/product.model.js";

class sellProductRepository {

    async addSellProduct(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            const addData = {
                ...req,
                productIds: req.productIds.map((id) => ({
                    productId: new mongoose.Types.ObjectId(id),
                    isActive: true,
                })),
                addedBy: new mongoose.Types.ObjectId(loginDetails._id),
                modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
            };

            const prevDocument = await SellProduct.findOne().lean();

            if (prevDocument) {
                await SellProduct.updateOne(
                    { _id: prevDocument._id },
                    {
                        $set: {
                            productIds: addData.productIds,
                            modifiedBy: addData.modifiedBy,
                            modifiedDate: new Date(),
                        },
                    }
                );
                return true;
            }

            await SellProduct.create(addData);
            return true;

        } catch (error) {
            throw new baseError(500, error);
        }
    }


    async getSellProducts(req) {
        try {
            const pageSize =
                parseInt(req.pageSize) || DEFAULT_PAGINATION.PAGE_SIZE || 1;

            const currentPage =
                parseInt(req.currentPage) || DEFAULT_PAGINATION.CURRENT_PAGE || 10;

            const skip = (currentPage - 1) * pageSize;
            const limit = pageSize;

            // Get full document
            const sellProduct = await SellProduct.findOne()
                .populate({
                    path: "productIds.productId",
                    match:{isActive:true}, //for showing only active product on admin panel 
                    select: "productName productPhotos categoryId sellPrice",
                    populate: {
                        path: "categoryId",
                        select: "categoryName -_id",
                    },
                })
                .select("productIds -_id")
                .lean();

            if (!sellProduct) {
                return {
                    data: [],
                    pagination: {
                        currentPage,
                        pageSize: limit,
                        totalCount: 0,
                        totalPages: 0,
                    },
                };
            }
            console.log("product",sellProduct);
            
            const activeProducts = sellProduct.productIds.filter((p)=>p.productId!==null)
            const totalCount = activeProducts.length;

            //  Slice array for pagination
            const paginatedProducts = activeProducts.slice(
                skip,
                skip + limit
            );

            const totalPages = Math.ceil(totalCount / limit);

            return {
                data: paginatedProducts,
                pagination: {
                    currentPage,
                    pageSize: limit,
                    totalCount,
                    totalPages,
                },
            };
        } catch (error) {
            throw new baseError(500, error.message || error);
        }
    }


    async updateSellProducts(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            if (!Array.isArray(req)) {
                throw new Error("req must be an array of productIds");
            }

            const doc = await SellProduct.findOne({}).lean();

            const existingIds = doc.productIds.map(p =>
                p.productId.toString()
            );

            const newProducts = req
                .filter(id => !existingIds.includes(id))
                .map(id => ({
                    productId: new mongoose.Types.ObjectId(id),
                    isActive: true
                }));

            if (newProducts.length === 0) return true;

            await SellProduct.findOneAndUpdate(
                {},
                {
                    $push: {
                        productIds: { $each: newProducts }
                    },
                    $set: {
                        modifiedBy: new mongoose.Types.ObjectId(loginDetails._id)
                    }
                }
            );

            return true;

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // async updateSellProducts(req) {
    //     try {
    //         const loginDetails = httpContext.get("loginDetails");

    //         if (!Array.isArray(req)) {
    //             throw new Error("req must be an array of productIds");
    //         }

    //         let doc = await SellProduct.findOne({});

    //         // Ensure single document
    //         if (!doc) {
    //             doc = await SellProduct.create({
    //                 productIds: []
    //             });
    //         }

    //         const oldProductIds = doc.productIds.map(p =>
    //             p.productId.toString()
    //         );

    //         const uniqueReq = [...new Set(req.map(id => id.toString()))];

    //         const existingMap = new Map(
    //             doc.productIds.map(p => [
    //                 p.productId.toString(),
    //                 p.isActive
    //             ])
    //         );

    //         // Final merged list (preserve isActive)
    //         const finalProducts = uniqueReq.map(id => ({
    //             productId: new mongoose.Types.ObjectId(id),
    //             isActive: existingMap.has(id)
    //                 ? existingMap.get(id)
    //                 : true
    //         }));

    //         // FIND DIFF
    //         const addedProducts = uniqueReq.filter(id => !oldProductIds.includes(id));
    //         const removedProducts = oldProductIds.filter(id => !uniqueReq.includes(id));

    //         // Update SellProduct
    //         await SellProduct.findOneAndUpdate(
    //             { _id: doc._id },
    //             {
    //                 $set: {
    //                     productIds: finalProducts,
    //                     modifiedBy: new mongoose.Types.ObjectId(loginDetails._id)
    //                 }
    //             }
    //         );

    //         // 1. Added → INACTIVE
    //         if (addedProducts.length > 0) {
    //             await Product.updateMany(
    //                 { _id: { $in: addedProducts } },
    //                 {
    //                     $set: {
    //                         status: "INACTIVE",
    //                         modifiedDate: new Date(),
    //                     },
    //                 }
    //             );
    //         }

    //         // 2. Removed → maybe ACTIVE
    //         if (removedProducts.length > 0) {

    //             //Check usage everywhere
    //             const stillUsedInLot = await Lot.findOne({
    //                 productIds: { $in: removedProducts },
    //                 isActive: true
    //             });

    //             const stillUsedInAuction = await Auction.findOne({
    //                 "productId.productId": { $in: removedProducts },
    //                 isActive: true
    //             });

    //             const stillUsedInSell = await SellProduct.findOne({
    //                 _id: { $ne: doc._id },
    //                 "productIds.productId": { $in: removedProducts }
    //             });

    //             //Only activate if NOT used anywhere
    //             if (!stillUsedInLot && !stillUsedInAuction && !stillUsedInSell) {
    //                 await Product.updateMany(
    //                     { _id: { $in: removedProducts } },
    //                     {
    //                         $set: {
    //                             status: "ACTIVE",
    //                             modifiedDate: new Date(),
    //                         },
    //                     }
    //                 );
    //             }
    //         }

    //         return true;

    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }

    async deleteSellProducts(req) {
        try {
            const productId = new mongoose.Types.ObjectId(req.id);
            const updateQuery = await SellProduct.updateOne(
                {},
                {
                    $pull: {
                        productIds: { productId: productId }
                    }
                }
            );
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async productOrder(req) {
        try {
            const currentPage = Number(req?.currentPage) || DEFAULT_PAGINATION.CURRENT_PAGE;
            const pageSize = Number(req?.pageSize) || DEFAULT_PAGINATION.PAGE_SIZE;

            const SKIP = (currentPage - 1) * pageSize;
            const LIMIT = pageSize;

            const pipeline = [
                {
                    $match: {
                        orderStatus: "paid",
                    },
                },
                {
                    $lookup: {
                        from: "db_vsb_users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "userId",
                    },
                },
                { $unwind: "$userId" },
            ];

            if (req.searchData) {
                pipeline.push({
                    $match: {
                        "userId.fullName": {
                            $regex: req.searchData,
                            $options: "i",
                        },
                    },
                });
            }

            pipeline.push(
                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "productId",
                    },
                },
                { $unwind: "$productId" },
                {
                    $facet: {
                        data: [
                            {
                                $project: {
                                    productId: {
                                        productName: 1,
                                        productPhotos: 1,
                                    },
                                    userId: {
                                        fullName: 1,
                                        email: 1,
                                    },
                                    price: 1,
                                    deliveryType: 1,
                                    orderStatus: 1,
                                    addedDate: 1,
                                    modifiedDate: 1,
                                },
                            },
                            { $skip: SKIP },
                            { $limit: LIMIT },
                        ],
                        totalCount: [
                            { $count: "count" }
                        ],
                    },
                }
            );

            const result = await BuyNow.aggregate(pipeline);

            const data = result[0].data;
            const totalCount = result[0].totalCount[0]?.count || 0;
            const totalPages = Math.ceil(totalCount / pageSize);

            return {
                data,
                totalPages,
            };

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async orderDetail(req) {
        try {
            const pipeline = [
                {
                    $match: {
                        _id: new mongoose.Types.ObjectId(req.bookingId)
                    }
                },

                // unwind products
                {
                    $unwind: {
                        path: "$productId",
                        preserveNullAndEmptyArrays: true
                    }
                },

                // product lookup
                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "productId"
                    }
                },
                {
                    $unwind: {
                        path: "$productId",
                        preserveNullAndEmptyArrays: true
                    }
                },

                // user lookup
                {
                    $lookup: {
                        from: "db_vsb_users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "userId"
                    }
                },
                {
                    $unwind: {
                        path: "$userId",
                        preserveNullAndEmptyArrays: true
                    }
                },

                //profile lookup (OPTIONAL)
                {
                    $lookup: {
                        from: "db_vsb_user_profiles",
                        localField: "userId._id",
                        foreignField: "userId",
                        as: "userProfile"
                    }
                },
                {
                    $unwind: {
                        path: "$userProfile",
                        preserveNullAndEmptyArrays: true// VERY IMPORTANT
                    }
                },

                // regroup
                {
                    $group: {
                        _id: "$_id",

                        productId: {
                            $push: {
                                _id: "$productId._id",
                                productName: "$productId.productName",
                                productPhotos: "$productId.productPhotos",
                                sellPrice: "$productId.sellPrice"
                            }
                        },

                        userId: {
                            $first: {
                                _id: "$userId._id",
                                fullName: "$userId.fullName",
                                email: "$userId.email",

                                // AFE FALLBACKS
                                mobile: {
                                    $ifNull: ["$userProfile.mobile", null]
                                },
                                profilePhoto: {
                                    $ifNull: ["$userProfile.profilePhoto", null]
                                }
                            }
                        },

                        price: { $first: "$price" },
                        deliveryType: { $first: "$deliveryType" },
                        orderStatus: { $first: "$orderStatus" },
                        addedDate: { $first: "$addedDate" },
                        modifiedDate: { $first: "$modifiedDate" },
                        address: { $first: "$address" }
                    }
                },

                {
                    $project: {
                        _id: 1,
                        productId: 1,
                        userId: 1,
                        price: 1,
                        deliveryType: 1,
                        orderStatus: 1,
                        addedDate: 1,
                        modifiedDate: 1,
                        address: 1
                    }
                }
            ];

            const result = await BuyNow.aggregate(pipeline);

            return result[0] || null;

        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new sellProductRepository();
