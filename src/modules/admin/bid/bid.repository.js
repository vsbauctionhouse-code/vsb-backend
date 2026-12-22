import { Bid } from "../../user/bid/bid.model.js";
import Auction from "../auction/auction.model.js";
import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import { getIO } from "../../../../socket/socket.js";
import UserRegister from "../../user/auth/auth.model.js";
import Product from "../../admin/products/product.model.js";
import Lot from "../../admin/lot/lot.model.js";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";

class bidRepository {

    async allBidsOnProductByAuction(req) {
        try {
            const filter = {
                auctionId: new mongoose.Types.ObjectId(req.auctionId),
                ...(req.lotId
                    ? { lotId: new mongoose.Types.ObjectId(req.lotId) }
                    : { productId: new mongoose.Types.ObjectId(req.productId) }
                ),
            };
            console.log(filter)
            const bids = await Bid.aggregate([
                { $match: filter },
                {
                    $lookup: {
                        from: "db_vsb_users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "user",
                    },
                },
                { $unwind: "$user" },
                {
                    $project: {
                        _id: 0,
                        bidAmount: 1,
                        addedDate: 1,
                        isHighest: 1,
                        isWinner: 1,
                        status: 1,
                        userName: "$user.fullName",
                        userId: "$user._id"
                    },
                },
                { $sort: { bidAmount: -1 } },
            ]);

            return bids;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async stopBidOnProductInAuction(req) {
        try {
            const auctionId = new mongoose.Types.ObjectId(req.auctionId);

            let filter = { _id: auctionId };
            let updateData = {};

            if (req.productId) {
                filter["productId.productId"] = new mongoose.Types.ObjectId(req.productId);

                updateData = {
                    $set: {
                        "productId.$.isActive": false,
                        modifiedDate: new Date(),
                    },
                };
            }

            if (req.lotId) {
                filter["lotId.lotId"] = new mongoose.Types.ObjectId(req.lotId);

                updateData = {
                    $set: {
                        "lotId.$.isActive": false,
                        modifiedDate: new Date(),
                    },
                };
            }

            await Auction.findOneAndUpdate(filter, updateData);

            //ark winner of auction
            const bidFilter = {
                auctionId: new mongoose.Types.ObjectId(req.auctionId),
            };

            if (req.productId) {
                bidFilter.productId = new mongoose.Types.ObjectId(req.productId);
                var productId = req.productId;
            }

            if (req.lotId) {
                bidFilter.lotId = new mongoose.Types.ObjectId(req.lotId);
                var lotId = req.lotId;
            }

            //highest bid
            const highestBid = await Bid.findOne(bidFilter)
                .sort({ bidAmount: -1 })
                .lean();

            if (!highestBid) {
                console.log("No bids found, skipping...", bidFilter);
                return null;
            }

            // Reset all bids
            await Bid.updateMany(
                bidFilter,
                {
                    $set: {
                        isWinner: false,
                        isHighest: false,
                        status: "LOST",
                    },
                }
            );

            // Mark highest as winner
            await Bid.updateOne(
                { _id: highestBid._id },
                {
                    $set: {
                        isWinner: true,
                        isHighest: true,
                        status: "WINNER",
                    },
                }
            );

            //refresh the page
            const roomId = `bid_${auctionId}_${productId || "null"}_${lotId || "null"}`
            const io = getIO();
            io.to(roomId).emit("refresh", {
                data: "refresh page"
            })
            console.log("hi", highestBid.userId);
            //gettin data for notification
            const user = await UserRegister.findById(highestBid.userId).lean();
            const auction = await Auction.findById(highestBid.auctionId).lean();

            let item = "";
            if (highestBid.productId) {
                const product = await Product.findById(highestBid.productId).lean();
                item = product?.productName || "Product";
            }

            if (highestBid.lotId) {
                const lot = await Lot.findById(highestBid.lotId).lean();
                item = lot?.lotName || "Lot";
            }


            return {
                user, auction, item,
                winningBid: {
                    _id: highestBid._id,
                    bidAmount: highestBid.bidAmount,
                    userId: highestBid.userId,
                    productId: highestBid.productId,
                    lotId: highestBid.lotId,
                    auctionId: highestBid.auctionId,
                }
            };
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // async winners(req) {
    //     try {
    //         const filter = {
    //             isWinner: true
    //         }
    //         const currentPage = req?.currentPage || DEFAULT_PAGINATION.CURRENT_PAGE;
    //         const pageSize = req?.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

    //         const LIMIT = pageSize;
    //         const SKIP = (currentPage - 1) * pageSize;

    //         if (req.searchData) {
    //             filter.title = {
    //                 $regex: req.searchData,
    //                 $options: "i"
    //             };
    //         }
    //         const pipeline = [
    //             { $match: filter },
    //             {
    //                 $lookup: {
    //                     from: "db_vsb_auctions",
    //                     localField: "auctionId",
    //                     foreignField: "_id",
    //                     as: "auctionInfo"
    //                 }
    //             },
    //             { $unwind: { path: "$auctionInfo", preserveNullAndEmptyArrays: true } },

    //             {
    //                 $lookup: {
    //                     from: "db_vsb_products",
    //                     localField: "productId",
    //                     foreignField: "_id",
    //                     as: "productInfo"
    //                 }
    //             },
    //             { $unwind: { path: "$productInfo", preserveNullAndEmptyArrays: true } },

    //             {
    //                 $lookup: {
    //                     from: "db_vsb_lots",
    //                     localField: "lotId",
    //                     foreignField: "_id",
    //                     as: "lotInfo"
    //                 }
    //             },
    //             { $unwind: { path: "$lotInfo", preserveNullAndEmptyArrays: true } },

    //             {
    //                 $lookup: {
    //                     from: "db_vsb_user_profiles",
    //                     localField: "userId",
    //                     foreignField: "userId",
    //                     as: "userInfo"
    //                 }
    //             },
    //             { $unwind: { path: "$userInfo", preserveNullAndEmptyArrays: true } },

    //             {
    //                 $lookup: {
    //                     from: "db_vsb_users",
    //                     localField: "userId",
    //                     foreignField: "_id",
    //                     as: "userRegsiterInfo"
    //                 }
    //             },
    //             { $unwind: { path: "$userRegsiterInfo", preserveNullAndEmptyArrays: true } },

    //             {
    //                 $project: {
    //                     _id: 0,
    //                     auctionId: "$auctionInfo._id",
    //                     auctionName: "$auctionInfo.title",
    //                     auctionImage: "$auctionInfo.auctionImage",
    //                     productId: "$productInfo._id",
    //                     productName: "$productInfo.productName",
    //                     lotId: "$lotInfo._id",
    //                     lotName: "$lotInfo.lotName",
    //                     userId: "$userRegsiterInfo._id",
    //                     userName: "$userRegsiterInfo.fullName",
    //                     email: "$userRegsiterInfo.email",
    //                     mobile: "$userInfo.mobile",
    //                     profilePhoto: "$userInfo.profilePhoto",
    //                     bidAmount: 1,
    //                     status: 1,
    //                     isWinner: 1,
    //                     addedDate: 1,
    //                 }
    //             },


    //             { $sort: { addedDate: -1 } }
    //         ]
    //         const winners = await Bid.aggregate(pipeline);
    //         return winners
    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }
    async winners(req) {
        try {
            const filter = {
                isWinner: true
            }

            const currentPage = Number(req?.currentPage) || DEFAULT_PAGINATION.CURRENT_PAGE;
            const pageSize = Number(req?.pageSize) || DEFAULT_PAGINATION.PAGE_SIZE;

            const LIMIT = pageSize;
            const SKIP = (currentPage - 1) * pageSize;

            const pipeline = [
                { $match: filter },

                {
                    $lookup: {
                        from: "db_vsb_auctions",
                        localField: "auctionId",
                        foreignField: "_id",
                        as: "auctionInfo"
                    }
                },
                { $unwind: { path: "$auctionInfo", preserveNullAndEmptyArrays: true } },

                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "productInfo"
                    }
                },
                { $unwind: { path: "$productInfo", preserveNullAndEmptyArrays: true } },

                {
                    $lookup: {
                        from: "db_vsb_lots",
                        localField: "lotId",
                        foreignField: "_id",
                        as: "lotInfo"
                    }
                },
                { $unwind: { path: "$lotInfo", preserveNullAndEmptyArrays: true } },

                {
                    $lookup: {
                        from: "db_vsb_user_profiles",
                        localField: "userId",
                        foreignField: "userId",
                        as: "userInfo"
                    }
                },
                { $unwind: { path: "$userInfo", preserveNullAndEmptyArrays: true } },

                {
                    $lookup: {
                        from: "db_vsb_users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "userRegsiterInfo"
                    }
                },
                { $unwind: { path: "$userRegsiterInfo", preserveNullAndEmptyArrays: true } },

                ...(req.searchData ? [{
                    $match: {
                        $or: [
                            { "auctionInfo.title": { $regex: req.searchData, $options: "i" } },
                            { "userRegsiterInfo.fullName": { $regex: req.searchData, $options: "i" } }
                        ]
                    }
                }] : []),

                {
                    $project: {
                        _id: 0,
                        auctionId: "$auctionInfo._id",
                        auctionName: "$auctionInfo.title",
                        auctionImage: "$auctionInfo.auctionImage",
                        productId: "$productInfo._id",
                        productName: "$productInfo.productName",
                        lotId: "$lotInfo._id",
                        lotName: "$lotInfo.lotName",
                        userId: "$userRegsiterInfo._id",
                        userName: "$userRegsiterInfo.fullName",
                        email: "$userRegsiterInfo.email",
                        mobile: "$userInfo.mobile",
                        profilePhoto: "$userInfo.profilePhoto",
                        bidAmount: 1,
                        status: 1,
                        isWinner: 1,
                        addedDate: 1,
                    }
                },

                { $sort: { addedDate: -1 } },
                {
                    $facet: {
                        data: [
                            { $skip: SKIP },
                            { $limit: LIMIT }
                        ],
                        totalCount: [
                            { $count: "count" }
                        ]
                    }
                }
            ];

            const result = await Bid.aggregate(pipeline);

            const data = result[0]?.data || [];
            const totalCount = result[0]?.totalCount[0]?.count || 0;
            const totalPages = Math.ceil(totalCount / pageSize);

            return {
                data,
                totalPages
            };

        } catch (error) {
            throw new baseError(500, error);
        }
    }

}

export default new bidRepository();