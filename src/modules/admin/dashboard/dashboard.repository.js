import UserRegister from "../../user/auth/auth.model.js";
import Auction from "../auction/auction.model.js";
import Product from "../products/product.model.js";
import Seller from "../seller/seller.model.js";
import UserProduct from "../../user/sellwithUs/sellwithUs.model.js";
import SellProduct from "../../admin/sellProduct/sellProduct.model.js";
import SoldProduct from "../../user/buyNow/buyNow.model.js";
import baseError from "../../../error/base.error.js";
import { Bid } from "../../user/bid/bid.model.js"
class dashboardRepository {

    async countData() {
        try {

            const [
                totalUser,
                totalAuction,
                totalProduct,
                totalSeller,
                totalRequest,
                totalBuyNows
            ] = await Promise.all([
                UserRegister.countDocuments({ isVerified: true }),
                Auction.countDocuments(),
                Product.countDocuments(),
                Seller.countDocuments(),
                UserProduct.countDocuments(),
                SellProduct.findOne()
            ])
            const data = {
                totalUser,
                totalAuction,
                totalProduct,
                totalSeller,
                totalRequest,
                totalBuyNows:totalBuyNows.productIds.length
            }
            return data;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async recentData() {
        try {
            const pipeline = [
                {
                    $lookup: {
                        from: "db_vsb_categories",
                        localField: "categoryId",
                        foreignField: "_id",
                        as: "categoryInfo",
                    },
                },
                {
                    $unwind: {
                        path: "$categoryInfo",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: "db_vsb_user_profiles",
                        localField: "userId",
                        foreignField: "userId",
                        as: "userInfo",
                    },
                },
                {
                    $unwind: {
                        path: "$userInfo",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: "db_vsb_users",
                        localField: "userInfo.userId",
                        foreignField: "_id",
                        as: "user",
                    },
                },
                {
                    $unwind: {
                        path: "$user",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $project: {
                        country: 1,
                        city: 1,
                        listingPeriod: 1,
                        photos: 1,
                        description: 1,
                        isActive: 1,
                        addedDate: 1,
                        categoryName: "$categoryInfo.categoryName",
                        userMobile: "$userInfo.mobile",
                        userName: "$user.fullName",
                        isListed: 1,
                    },
                },
                { $sort: { addedDate: -1 } },
                { $limit: 5 },
            ];

            const filter = {
                orderStatus: "paid",
            };

            const [
                sellRequest,
                soldProduct
            ] =
                await Promise.all([
                    UserProduct.aggregate(pipeline),
                    SoldProduct.find(filter)
                        .populate({
                            path: "productId",
                            select: "productName productPhotos",
                        })
                        .populate({
                            path: "userId",
                            select: "fullName email",
                        })
                        .select(
                            "productId userId price deliveryType orderStatus addedDate modifiedDate",
                        )
                        .limit(5)
                        .lean()
                ])

            const data = {
                sellRequest,
                soldProduct
            }
            return data;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async recentLiveAuction() {
        try {
            const currentDate = new Date();

            const auctions = await Auction.find({
                $and: [
                    { startDate: { $lt: currentDate } },
                    { endDate: { $gt: currentDate } }
                ]
            })
                .limit(10)
                .sort({ addedDate: -1 })
                .lean(); return auctions;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async bidsOnAuction() {
        try {
            const pipeline = [
                {
                    $group: {
                        _id: "$auctionId",
                        "totalBids": {
                            $sum: 1
                        }
                    }
                },
                {
                    $lookup: {
                        from: "db_vsb_auctions",
                        localField: "_id",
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
                    $project: {
                        "auctionName": "$auctionInfo.title",
                        totalBids: 1
                    }
                }
            ]
            const bids = await Bid.aggregate(pipeline);
            return bids;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async auctionRevenue() {
        try {
            const pipeline = [
                {
                    $match: {
                        isWinner: true
                    }
                },
                {
                    $group: {
                        _id: "$auctionId",
                        totalRevenue: {
                            $sum: "$bidAmount"
                        }
                    }
                },
                {
                    $lookup: {
                        from: "db_vsb_auctions",
                        localField: "_id",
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
                    $project: {
                        auctionName: "$auctionInfo.title",
                        totalRevenue: 1
                    }
                }
            ]

            const auctionRevenue = await Bid.aggregate(pipeline);
            return auctionRevenue;
        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new dashboardRepository();