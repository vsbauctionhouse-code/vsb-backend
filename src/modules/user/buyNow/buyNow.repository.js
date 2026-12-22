import baseError from "../../../error/base.error.js";
import SellProduct from "../../admin/sellProduct/sellProduct.model.js";
import mongoose from "mongoose";
import httpContext from "express-http-context";
import BuyNow from "./buyNow.model.js";
import { Payment } from "../bid/bid.model.js";
import Product from "../../admin/products/product.model.js";
import Address from "../addressBook/address.model.js";
import Invoice from "../../admin/invoice/invoice.model.js";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";
import User from "../auth/auth.model.js";
import userProfile from "../profile/profile.model.js";

class buyNowRepository {

    async getBuyNow(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            // Prepare userId only if user is logged in
            const userId = loginDetails?.loginId
                ? new mongoose.Types.ObjectId(loginDetails.loginId)
                : null;

            const page = Number(req.page) || DEFAULT_PAGINATION.CURRENT_PAGE;
            const pageSize = Number(req.pageSize) || DEFAULT_PAGINATION.PAGE_SIZE;
            const skip = (page - 1) * pageSize;

            const pipeline = [
                // Match active sell products
                {
                    $match: { isActive: true },
                },


                // Unwind productIds array
                {
                    $unwind: {
                        path: "$productIds",
                        preserveNullAndEmptyArrays: false
                    }
                },

                // Lookup product details
                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productIds.productId",
                        foreignField: "_id",
                        as: "productInfo"
                    }
                },

                // Unwind productInfo
                {
                    $unwind: {
                        path: "$productInfo",
                        preserveNullAndEmptyArrays: false
                    }
                },

                // Only include active products
                {
                    $match: {
                        "productInfo.isActive": true,
                        "productIds.isActive": true
                    }
                }
            ];

            // Apply search filter if provided
            if (req.searchData) {
                pipeline.push({
                    $match: {
                        "productInfo.productName": {
                            $regex: req.searchData,
                            $options: "i"
                        }
                    }
                });
            }

            // If user is logged in, add favourite lookup
            if (userId) {
                pipeline.push(
                    {
                        $lookup: {
                            from: "db_vsb_user_favourites",
                            let: { productId: "$productInfo._id", userId: userId },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$productId", "$$productId"] },
                                                { $eq: ["$userId", "$$userId"] },
                                                { $eq: ["$isActive", true] }
                                            ]
                                        }
                                    }
                                }
                            ],
                            as: "favouriteData"
                        }
                    },
                    {
                        $addFields: {
                            isFavourite: {
                                $gt: [{ $size: "$favouriteData" }, 0]
                            }
                        }
                    }
                );
            } else {
                // For guest users, default isFavourite to false
                pipeline.push({
                    $addFields: {
                        isFavourite: false
                    }
                });
            }

            // Final projection
            pipeline.push({
                $project: {
                    _id: "$productInfo._id",
                    productName: "$productInfo.productName",
                    productPhotos: "$productInfo.productPhotos",
                    sellPrice: "$productInfo.sellPrice",
                    isActive: "$productIds.isActive",
                    isFavourite: 1
                }
            });

            pipeline.push({
                $sort: {
                    isActive: -1
                }
            });

            // Pagination with total count
            pipeline.push({
                $facet: {
                    data: [
                        { $skip: skip },
                        { $limit: pageSize }
                    ],
                    totalCount: [
                        { $count: "count" }
                    ]
                }
            });

            const result = await SellProduct.aggregate(pipeline);

            const data = result[0]?.data || [];
            const totalCount = result[0]?.totalCount[0]?.count || 0;
            const totalPages = Math.ceil(totalCount / pageSize);

            return {
                productIds: data,
                totalPages
            };

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async addUserPurchase(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            // fetch address document
            const address = await Address.findOne({
                _id: new mongoose.Types.ObjectId(req.addressId),
                userId: new mongoose.Types.ObjectId(loginDetails.loginId),
                isActive: true,
            })
                .select("addressLine1 addressLine2 locality pincode addressType isPrimary coordinates")
                .lean();

            // if (!address) {
            //     throw new baseError(404, "Address not found");
            // }

            const addData = {
                ...req,
                productId: req.productId.map(
                    (id) => new mongoose.Types.ObjectId(id)
                ),
                address,                // embed full address object
                addressId: undefined,   // remove addressId — not in schema
                userId: new mongoose.Types.ObjectId(loginDetails.loginId),
                addedBy: new mongoose.Types.ObjectId(loginDetails.loginId),
            };

            const insertQuery = await BuyNow.create(addData);
            return insertQuery;

        } catch (error) {
            throw new baseError(500, error);
        }
    }


    async updateOrderStatus(req) {
        try {
            const filter = {
                razorpayOrderId: req.razorpayOrderId,
            };
            const updateData = {
                paymentId: req.paymentId,
                orderStatus: "paid",
                paymentStatus: "success"
            };
            const purchase = await BuyNow.findOneAndUpdate(filter, updateData);
            return purchase;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async productSellPrice(req) {
        try {
            const productIds = req.productId.map(
                (id) => new mongoose.Types.ObjectId(id),
            );
            const products = await Product.find({ _id: { $in: productIds } })
                .select("sellPrice")
                .lean();
            if (!products || products.length === 0) {
                return null;
            }
            const totalPrice = products.reduce((sum, p) => sum + p.sellPrice, 0);
            return totalPrice;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async addPayment(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            const addData = {
                ...req,
                userId: new mongoose.Types.ObjectId(loginDetails.loginId),
                status: "CREATED",
                addedDate: new Date(),
                modifiedDate: new Date(),
            };

            await Payment.create(addData);

            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async updatePayment(req) {
        try {
            const filter = {
                orderId: req.orderId,
            };
            const updateData = {
                paymentId: req.paymentId,
                status: "PAID",
            };
            const updateQuery = await Payment.findOneAndUpdate(filter, updateData, {
                new: true,
            });
            return updateQuery;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async removeItem(req) {
        try {
            // req is array of ids ["id1", "id2"]
            const productIds = req.map((id) => new mongoose.Types.ObjectId(id));

            await SellProduct.updateOne(
                { "productIds.productId": { $in: productIds } },
                {
                    $set: {
                        "productIds.$[elem].isActive": false,
                    },
                },
                {
                    arrayFilters: [
                        { "elem.productId": { $in: productIds } },
                    ],
                }
            );

            return true;

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // async purchaseHistory(req) {
    //     try {
    //         const loginDetails = httpContext.get("loginDetails");
    //         const filter = {
    //             userId: new mongoose.Types.ObjectId(loginDetails.loginId),
    //             paymentStatus: "success"
    //         };
    //         const purchaseHistory = await BuyNow.find(filter)
    //             .populate({
    //                 path: "productId",
    //                 select: "productName productPhotos -_id sellPrice",
    //             })
    //             .select("productId price -_id")
    //             .lean();

    //         return purchaseHistory;
    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }

    async purchaseHistory(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            const userId = new mongoose.Types.ObjectId(loginDetails.loginId);

            // 1. Normal Purchase History
            const filter = {
                userId,
                paymentStatus: "success"
            };

            const purchaseHistory = await BuyNow.find(filter)
                .populate({
                    path: "productId",
                    select: "productName productPhotos -_id sellPrice",
                })
                .select("productId price -_id")
                .lean();

            // 2. Auction Invoice History
            const invoiceHistory = await Invoice.find({
                winnerId: userId
            })
                .populate({
                    path: "auctionId",
                    select: "title"
                })
                .populate({
                    path: "productId",
                    select: "productName productPhotos sellPrice"
                })
                .populate({
                    path: "lotId",
                    select: "lotName"
                })
                .select("invoiceNumber auctionId productId lotId invoiceDate totalAmount hammerPrice invoiceUrl status")
                .sort({ invoiceDate: -1 })
                .lean();
            console.log("invoiceHistory", invoiceHistory)
            // 3. Return both histories separately
            return {
                purchaseHistory: purchaseHistory.map(item => ({
                    ...item,
                    type: "PURCHASE_HISTORY"
                })),

                invoiceHistory: invoiceHistory.map(item => ({
                    ...item,
                    type: "INVOICE_HISTORY"
                }))
            };

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // async purchaseHistoryWeb(req) {
    //     try {
    //         const loginDetails = httpContext.get("loginDetails");
    //         const filter = {
    //             userId: new mongoose.Types.ObjectId(loginDetails.loginId),
    //             paymentStatus: "success"
    //         };
    //         const pipeline = [
    //             {
    //                 $match: filter
    //             },
    //             {
    //                 $lookup: {
    //                     from: "db_vsb_products",
    //                     localField: "productId",
    //                     foreignField: "_id",
    //                     as: "productInfo"
    //                 }
    //             },
    //             {
    //                 $unwind: "$productInfo"
    //             },
    //             {
    //                 $project: {
    //                     productName: "$productInfo.productName",
    //                     // sellPrice : "$productInfo.sellPrice",
    //                     razorpayOrderId: 1,
    //                     deliveryType: 1,
    //                     addedDate: 1,
    //                     quantity: 1,
    //                     price: 1
    //                 }
    //             }
    //         ]
    //         const purchaseHistoryWeb = await BuyNow.aggregate(pipeline)
    //         return purchaseHistoryWeb
    //     } catch (error) {
    //         throw error
    //     }
    // }

    async purchaseHistoryWeb(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            const userId = new mongoose.Types.ObjectId(loginDetails.loginId);
            const { type } = req.query;

            // 1. Normal Purchase History
            if (type === "PURCHASE_HISTORY") {

                const filter = {
                    userId,
                    paymentStatus: "success"
                };

                const pipeline = [
                    {
                        $match: filter
                    },
                    {
                        $lookup: {
                            from: "db_vsb_products",
                            localField: "productId",
                            foreignField: "_id",
                            as: "productInfo"
                        }
                    },
                    {
                        $unwind: "$productInfo"
                    },
                    {
                        $project: {
                            productName: "$productInfo.productName",
                            productPhotos: "$productInfo.productPhotos",
                            razorpayOrderId: 1,
                            deliveryType: 1,
                            addedDate: 1,
                            quantity: 1,
                            price: 1,
                            type: {
                                $literal: "PURCHASE_HISTORY"
                            }
                        }
                    }
                ];

                return await BuyNow.aggregate(pipeline);
            }

            // 2. Auction Invoice History
            if (type === "INVOICE_HISTORY") {

                const pipeline = [
                    {
                        $match: {
                            winnerId: userId,
                            status: "GENERATED"
                        }
                    },
                    {
                        $lookup: {
                            from: "db_vsb_auctions",
                            localField: "auctionId",
                            foreignField: "_id",
                            as: "auctionInfo"
                        }
                    },
                    {
                        $unwind: {
                            path: "$auctionInfo",
                            preserveNullAndEmptyArrays: true
                        }
                    },
                    {
                        $lookup: {
                            from: "db_vsb_products",
                            localField: "productId",
                            foreignField: "_id",
                            as: "productInfo"
                        }
                    },
                    {
                        $unwind: {
                            path: "$productInfo",
                            preserveNullAndEmptyArrays: true
                        }
                    },
                    {
                        $project: {
                            invoiceNumber: 1,
                            invoiceUrl: 1,
                            invoiceDate: 1,
                            dueDate: 1,
                            hammerPrice: 1,
                            totalAmount: 1,
                            taxAmount: 1,
                            status: 1,

                            auctionName: "$auctionInfo.title",
                            productName: "$productInfo.productName",

                            type: {
                                $literal: "INVOICE_HISTORY"
                            }
                        }
                    },
                    {
                        $sort: {
                            invoiceDate: -1
                        }
                    }
                ];

                return await Invoice.aggregate(pipeline);
            }

            throw new baseError(400, "Invalid history type");

        } catch (error) {
            throw error;
        }
    }

    async updateCart(req) {
        try {
            const productIds = req.map(id => new mongoose.Types.ObjectId(id));

            const result = await SellProduct.aggregate([
                {
                    $match: {
                        "productIds.productId": { $in: productIds }
                    }
                },
                {
                    $unwind: "$productIds"
                },
                {
                    $match: {
                        "productIds.productId": { $in: productIds }
                    }
                },
                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productIds.productId",
                        foreignField: "_id",
                        as: "productData"
                    }
                },

                {
                    $unwind: "$productData"
                },

                {
                    $project: {
                        _id: "$productData._id",
                        productName: "$productData.productName",
                        productPhotos: "$productData.productPhotos",
                        sellPrice: "$productData.sellPrice",
                        isActive: "$productIds.isActive"
                    }
                }
            ]);

            return {
                productIds: result
            };

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getUserInfo(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const userProfileInfo = await userProfile.findOne({ userId: new mongoose.Types.ObjectId(loginDetails.loginId) }).lean();
            const user = await User.findOne({ _id: new mongoose.Types.ObjectId(loginDetails.loginId) }).lean();
            return {
                mobileNo: userProfileInfo?.mobileNo || null,
                fullName: user?.fullName,
                email: user?.email,
            };
        } catch (error) {
            throw error;
        }
    }


    async getOrderWithDetails(orderId) {
        const order = await BuyNow.findById(orderId)
            .populate("productId", "productName sellPrice productPhotos")
            .populate("userId", "name email phone")
            .populate("paymentId", "razorpayPaymentId amount status")
            .lean();

        return order;
    }
}

export default new buyNowRepository();
