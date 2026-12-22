import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import Auction from '../../admin/auction/auction.model.js'
import Product from "../../admin/products/product.model.js"
import Lot from "../../admin/lot/lot.model.js"
import { Deposit } from "../../user/bid/bid.model.js"
import UserFollow, { AuctionFollow } from "../follow/follow.model.js"
import httpContext from "express-http-context";
class auctionRepository {



    async auctionList(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            // Prepare userId only if logged in
            const userId = loginDetails?.loginId
                ? new mongoose.Types.ObjectId(loginDetails.loginId)
                : null;

            const { auctionType } = req;
            const now = new Date();

            let filter = { isActive: true };

            if (req.searchData) {
                filter.title = {
                    $regex: req.searchData,
                    $options: "i"
                };
            }

            switch (auctionType) {
                case "upcoming":
                    filter = {
                        ...filter,
                        startDate: { $gt: now }
                    };
                    break;

                case "live":
                    filter = {
                        ...filter,
                        startDate: { $lte: now },
                        endDate: { $gte: now }
                    };
                    break;

                case "past":
                    filter = {
                        ...filter,
                        endDate: { $lt: now }
                    };
                    break;

                default:
                    break;
            }

            const auctionList = await Auction.find(filter)
                .sort({ startDate: 1 })
                .select("title auctionImage startDate endDate streamURL")
                .lean();

            // Add isFollow key
            if (userId) {
                const auctionIds = auctionList.map(a => a._id);

                const follows = await AuctionFollow.find({
                    auctionId: { $in: auctionIds },
                    userId: userId,
                    isFollow: true,
                    isActive: true
                }).lean();

                const followedMap = new Set(
                    follows.map(f => f.auctionId.toString())
                );

                auctionList.forEach(a => {
                    a.isFollow = followedMap.has(a._id.toString());
                });
            } else {
                // Guest user
                auctionList.forEach(a => {
                    a.isFollow = false;
                });
            }

            return auctionList;

        } catch (error) {
            throw new baseError(500, error.message || error);
        }
    }

    async auctionProducts(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            // Prepare userId only if logged in
            const userId = loginDetails?.loginId
                ? new mongoose.Types.ObjectId(loginDetails.loginId)
                : null;

            const matchStage = {
                _id: new mongoose.Types.ObjectId(req._id),
                isActive: true,
            };
            console.log(matchStage);
            const pipeline = [
                // Match auction
                {
                    $match: matchStage,
                },

                // Unwind productId array
                {
                    $unwind: {
                        path: "$productId",
                        preserveNullAndEmptyArrays: false,
                    },
                },

                // Lookup product details
                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productId.productId",
                        foreignField: "_id",
                        as: "productInfo",
                    },
                },

                {
                    $unwind: {
                        path: "$productInfo",
                        preserveNullAndEmptyArrays: false,
                    },
                },
                //added isActive condition here 
                {
                    $match: {
                        "productInfo.isActive": true
                    }
                },

                // Get highest bid for this auction + product
                {
                    $lookup: {
                        from: "db_vsb_bids",
                        let: {
                            auctionId: "$_id",
                            productId: "$productInfo._id"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            {
                                                $eq: [
                                                    "$auctionId",
                                                    "$$auctionId"
                                                ]
                                            },
                                            {
                                                $eq: [
                                                    "$productId",
                                                    "$$productId"
                                                ]
                                            }
                                        ]
                                    }
                                }
                            },
                            {
                                $sort: {
                                    bidAmount: -1
                                }
                            },
                            {
                                $limit: 1
                            }
                        ],
                        as: "bidInfo"
                    }
                },

                // Convert bidInfo array to object
                {
                    $unwind: {
                        path: "$bidInfo",
                        preserveNullAndEmptyArrays: true
                    }
                },

                // Current/highest bid
                {
                    $addFields: {
                        currentBid: {
                            $ifNull: [
                                "$bidInfo.bidAmount",
                                0
                            ]
                        }
                    }
                },
            ];

            // Apply search
            if (req.searchData) {
                pipeline.push({
                    $match: {
                        "productInfo.productName": {
                            $regex: req.searchData,
                            $options: "i",
                        },
                    },
                });
            }

            // Add follow logic if user exists
            if (userId) {
                pipeline.push(
                    {
                        $lookup: {
                            from: "db_vsb_user_follows",
                            let: {
                                productId: "$productInfo._id",
                                auctionId: "$_id",
                                userId: userId
                            },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                {
                                                    $eq: [
                                                        "$productId",
                                                        { $toObjectId: "$$productId" } // FIX
                                                    ]
                                                },
                                                {
                                                    $eq: [
                                                        "$auctionId",
                                                        { $toObjectId: "$$auctionId" } // FIX
                                                    ]
                                                },
                                                {
                                                    $eq: [
                                                        "$userId",
                                                        { $toObjectId: "$$userId" } // FIX
                                                    ]
                                                },
                                                { $eq: ["$isFollow", true] },
                                                { $eq: ["$isActive", true] }
                                            ]
                                        }
                                    }
                                }
                            ],
                            as: "followData"
                        }
                    },
                    {
                        $addFields: {
                            isFollow: {
                                $gt: [{ $size: "$followData" }, 0]
                            }
                        }
                    }
                );
            } else {
                // Guest user
                pipeline.push({
                    $addFields: {
                        isFollow: false
                    }
                });
            }

            // Final projection (unchanged + isFollow)
            pipeline.push({
                $project: {
                    _id: "$productInfo._id",
                    productName: "$productInfo.productName",
                    productPhotos: "$productInfo.productPhotos",
                    estimatePrice: "$productInfo.estimatePrice",
                    reservePrice: "$productInfo.reservePrice",
                    isActive: "$productId.isActive",
                    isFollow: "$isFollow",
                    currentBid: 1
                },
            });

            const result = await Auction.aggregate(pipeline);

            return {
                products: result
            };

        } catch (error) {
            throw new baseError(500, error);
        }
    }


    async auctionProductsWeb(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            const userId = loginDetails?.loginId
                ? new mongoose.Types.ObjectId(loginDetails.loginId)
                : null;

            const {
                categoryId,
                subCategoryId, //ADDED
                minPrice,
                maxPrice,
                sort = 1,
            } = req;

            const baseProductMatch = { "productInfo.isActive": true };



            if (categoryId) {
                const categoryIds = Array.isArray(categoryId)
                    ? categoryId
                    : [categoryId];

                baseProductMatch["productInfo.categoryId"] = {
                    $in: categoryIds.map(
                        id => new mongoose.Types.ObjectId(id)
                    )
                };
            }

            if (subCategoryId) {
                const subCategoryIds = Array.isArray(subCategoryId)
                    ? subCategoryId
                    : [subCategoryId];

                baseProductMatch["productInfo.subCategoryId"] = {
                    $in: subCategoryIds.map(
                        id => new mongoose.Types.ObjectId(id)
                    )
                };
            }

            if (minPrice || maxPrice) {
                baseProductMatch["productInfo.estimatePrice"] = {};
                if (minPrice) baseProductMatch["productInfo.estimatePrice"].$gte = Number(minPrice);
                if (maxPrice) baseProductMatch["productInfo.estimatePrice"].$lte = Number(maxPrice);
            }

            const matchStage = {
                _id: new mongoose.Types.ObjectId(req._id),
                isActive: true,
            };

            console.log(" matchStage", matchStage);

            const pipeline = [
                // Match auction
                {
                    $match: matchStage,
                },

                // One product per document
                {
                    $unwind: {
                        path: "$productId",
                        preserveNullAndEmptyArrays: false,
                    },
                },

                // Lookup product details
                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productId.productId",
                        foreignField: "_id",
                        as: "productInfo",
                    },
                },

                {
                    $unwind: {
                        path: "$productInfo",
                        preserveNullAndEmptyArrays: false,
                    },
                },
                { $match: baseProductMatch },

                // Get highest bid for this auction + product
                {
                    $lookup: {
                        from: "db_vsb_bids",
                        let: {
                            auctionId: "$_id",
                            productId: "$productInfo._id"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            {
                                                $eq: [
                                                    "$auctionId",
                                                    "$$auctionId"
                                                ]
                                            },
                                            {
                                                $eq: [
                                                    "$productId",
                                                    "$$productId"
                                                ]
                                            }
                                        ]
                                    }
                                }
                            },
                            {
                                $sort: {
                                    bidAmount: -1
                                }
                            },
                            {
                                $limit: 1
                            }
                        ],
                        as: "bidInfo"
                    }
                },

                // Convert bidInfo array to object
                {
                    $unwind: {
                        path: "$bidInfo",
                        preserveNullAndEmptyArrays: true
                    }
                },

                // Current/highest bid
                {
                    $addFields: {
                        currentBid: {
                            $ifNull: [
                                "$bidInfo.bidAmount",
                                0
                            ]
                        }
                    }
                },

                // Auction status
                {
                    $addFields: {
                        auctionStatus: {
                            $switch: {
                                branches: [
                                    {
                                        case: {
                                            $gt: [
                                                "$startDate",
                                                "$$NOW"
                                            ]
                                        },
                                        then: "upcoming"
                                    },
                                    {
                                        case: {
                                            $and: [
                                                {
                                                    $lte: [
                                                        "$startDate",
                                                        "$$NOW"
                                                    ]
                                                },
                                                {
                                                    $gte: [
                                                        "$endDate",
                                                        "$$NOW"
                                                    ]
                                                }
                                            ]
                                        },
                                        then: "live"
                                    },
                                    {
                                        case: {
                                            $lt: [
                                                "$endDate",
                                                "$$NOW"
                                            ]
                                        },
                                        then: "past"
                                    }
                                ],
                                default: "upcoming"
                            }
                        }
                    }
                }
            ];

            // Search
            if (req.searchData) {
                pipeline.push({
                    $match: {
                        "productInfo.productName": {
                            $regex: req.searchData,
                            $options: "i",
                        },
                    },
                });
            }

            // Follow logic
            if (userId) {
                pipeline.push(
                    {
                        $lookup: {
                            from: "db_vsb_user_follows",
                            let: {
                                productId: "$productInfo._id",
                                auctionId: "$_id",
                                userId: userId
                            },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                {
                                                    $eq: [
                                                        "$productId",
                                                        "$$productId"
                                                    ]
                                                },
                                                {
                                                    $eq: [
                                                        "$auctionId",
                                                        "$$auctionId"
                                                    ]
                                                },
                                                {
                                                    $eq: [
                                                        "$userId",
                                                        "$$userId"
                                                    ]
                                                },
                                                {
                                                    $eq: [
                                                        "$isFollow",
                                                        true
                                                    ]
                                                },
                                                {
                                                    $eq: [
                                                        "$isActive",
                                                        true
                                                    ]
                                                }
                                            ]
                                        }
                                    }
                                }
                            ],
                            as: "followData"
                        }
                    },
                    {
                        $addFields: {
                            isFollow: {
                                $gt: [
                                    {
                                        $size: "$followData"
                                    },
                                    0
                                ]
                            }
                        }
                    }
                );
            } else {
                pipeline.push({
                    $addFields: {
                        isFollow: false
                    }
                });
            }

            // Final response
            pipeline.push({
                $project: {
                    _id: "$productInfo._id",
                    auctionImage: 1,
                    title: 1,
                    auctionStartDate: "$startDate",
                    auctionEndDate: "$endDate",
                    isFollow: 1,

                    streamURL: "$streamURL",
                    productName: "$productInfo.productName",
                    categoryId: "$productInfo.categoryId",
                    subCategoryId: "$productInfo.subCategoryId",
                    productPhotos: "$productInfo.productPhotos",
                    estimatePrice: "$productInfo.estimatePrice",
                    reservePrice: "$productInfo.reservePrice",
                    isActive: "$productId.isActive",

                    // Highest bid
                    currentBid: 1,

                    auctionStatus: 1,
                },
            });

            const [result, auction] = await Promise.all([
                Auction.aggregate(pipeline),
                Auction.find(matchStage).select("startDate endDate streamURL title auctionImage isFollow").lean()
            ])

            console.log("result", result)
            console.log("auction", auction)

            return {
                products: result,
                auction: auction,
                auctionId: req._id
            };

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // async auctionProductsWeb(req) {
    //     try {
    //         const loginDetails = httpContext.get("loginDetails");
    //         const userId = loginDetails?.loginId
    //             ? new mongoose.Types.ObjectId(loginDetails.loginId)
    //             : null;

    //         const {
    //             categoryId,
    //             subCategoryId,
    //             minPrice,
    //             maxPrice,
    //             searchData,
    //         } = req;

    //         const auctionObjectId = new mongoose.Types.ObjectId(req._id);

    //         // 1. AUCTION DETAILS: independent of all product filters
    //         const auction = await Auction.findOne({
    //             _id: auctionObjectId,
    //             isActive: true,
    //         })
    //             .select("title startDate endDate streamURL auctionImage")
    //             .lean();

    //         if (!auction) {
    //             return { auctionDetails: null, products: [] };
    //         }

    //         let auctionIsFollow = false;
    //         if (userId) {
    //             const follow = await UserFollow.findOne({
    //                 auctionId: auctionObjectId,
    //                 userId,
    //                 isFollow: true,
    //                 isActive: true,
    //             }).lean();
    //             auctionIsFollow = !!follow;
    //         }

    //         const auctionDetails = {
    //             title: auction.title,
    //             auctionStartDate: auction.startDate,
    //             auctionEndDate: auction.endDate,
    //             streamURL: auction.streamURL,
    //             auctionImage: auction.auctionImage,
    //             isFollow: auctionIsFollow,
    //         };

    //         // 2. PRODUCT FILTERS: only affect the products list
    //         const baseProductMatch = { "productInfo.isActive": true };

    //         if (categoryId) {
    //             const ids = Array.isArray(categoryId) ? categoryId : [categoryId];
    //             baseProductMatch["productInfo.categoryId"] = {
    //                 $in: ids.map((id) => new mongoose.Types.ObjectId(id)),
    //             };
    //         }

    //         if (subCategoryId) {
    //             const ids = Array.isArray(subCategoryId) ? subCategoryId : [subCategoryId];
    //             baseProductMatch["productInfo.subCategoryId"] = {
    //                 $in: ids.map((id) => new mongoose.Types.ObjectId(id)),
    //             };
    //         }

    //         if (minPrice || maxPrice) {
    //             baseProductMatch["productInfo.estimatePrice"] = {};
    //             if (minPrice) baseProductMatch["productInfo.estimatePrice"].$gte = Number(minPrice);
    //             if (maxPrice) baseProductMatch["productInfo.estimatePrice"].$lte = Number(maxPrice);
    //         }

    //         if (searchData) {
    //             // escape regex special chars so user input can't break the query
    //             const safe = String(searchData).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    //             baseProductMatch["productInfo.productName"] = { $regex: safe, $options: "i" };
    //         }

    //         const pipeline = [
    //             { $match: { _id: auctionObjectId, isActive: true } },
    //             { $unwind: { path: "$productId", preserveNullAndEmptyArrays: false } },
    //             {
    //                 $lookup: {
    //                     from: "db_vsb_products",
    //                     localField: "productId.productId",
    //                     foreignField: "_id",
    //                     as: "productInfo",
    //                 },
    //             },
    //             { $unwind: { path: "$productInfo", preserveNullAndEmptyArrays: false } },
    //             { $match: baseProductMatch },

    //             // Highest bid
    //             {
    //                 $lookup: {
    //                     from: "db_vsb_bids",
    //                     let: { auctionId: "$_id", productId: "$productInfo._id" },
    //                     pipeline: [
    //                         {
    //                             $match: {
    //                                 $expr: {
    //                                     $and: [
    //                                         { $eq: ["$auctionId", "$$auctionId"] },
    //                                         { $eq: ["$productId", "$$productId"] },
    //                                     ],
    //                                 },
    //                             },
    //                         },
    //                         { $sort: { bidAmount: -1 } },
    //                         { $limit: 1 },
    //                     ],
    //                     as: "bidInfo",
    //                 },
    //             },
    //             { $unwind: { path: "$bidInfo", preserveNullAndEmptyArrays: true } },
    //             { $addFields: { currentBid: { $ifNull: ["$bidInfo.bidAmount", 0] } } },

    //             // Auction status
    //             {
    //                 $addFields: {
    //                     auctionStatus: {
    //                         $switch: {
    //                             branches: [
    //                                 { case: { $gt: ["$startDate", "$$NOW"] }, then: "upcoming" },
    //                                 {
    //                                     case: {
    //                                         $and: [
    //                                             { $lte: ["$startDate", "$$NOW"] },
    //                                             { $gte: ["$endDate", "$$NOW"] },
    //                                         ],
    //                                     },
    //                                     then: "live",
    //                                 },
    //                                 { case: { $lt: ["$endDate", "$$NOW"] }, then: "past" },
    //                             ],
    //                             default: "upcoming",
    //                         },
    //                     },
    //                 },
    //             },
    //         ];

    //         // Per-product follow
    //         if (userId) {
    //             pipeline.push(
    //                 {
    //                     $lookup: {
    //                         from: "db_vsb_user_follows",
    //                         let: { productId: "$productInfo._id", auctionId: "$_id", userId },
    //                         pipeline: [
    //                             {
    //                                 $match: {
    //                                     $expr: {
    //                                         $and: [
    //                                             { $eq: ["$productId", "$$productId"] },
    //                                             { $eq: ["$auctionId", "$$auctionId"] },
    //                                             { $eq: ["$userId", "$$userId"] },
    //                                             { $eq: ["$isFollow", true] },
    //                                             { $eq: ["$isActive", true] },
    //                                         ],
    //                                     },
    //                                 },
    //                             },
    //                         ],
    //                         as: "followData",
    //                     },
    //                 },
    //                 { $addFields: { isFollow: { $gt: [{ $size: "$followData" }, 0] } } }
    //             );
    //         } else {
    //             pipeline.push({ $addFields: { isFollow: false } });
    //         }

    //         // Only product fields here, no auction fields
    //         pipeline.push({
    //             $project: {
    //                 _id: "$productInfo._id",
    //                 productName: "$productInfo.productName",
    //                 categoryId: "$productInfo.categoryId",
    //                 subCategoryId: "$productInfo.subCategoryId",
    //                 productPhotos: "$productInfo.productPhotos",
    //                 estimatePrice: "$productInfo.estimatePrice",
    //                 reservePrice: "$productInfo.reservePrice",
    //                 isActive: "$productId.isActive",
    //                 currentBid: 1,
    //                 auctionStatus: 1,
    //                 isFollow: 1,
    //             },
    //         });

    //         const products = await Auction.aggregate(pipeline);

    //         return { auctionDetails, products, auctionId: req._id };
    //     } catch (error) {
    //         throw new baseError(500, error.message || error);
    //     }
    // }

    async auctionLots(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            // Prepare userId only if logged in
            const userId = loginDetails?.loginId
                ? new mongoose.Types.ObjectId(loginDetails.loginId)
                : null;


            const { minPrice, maxPrice } = req
            const baseProductMatch = { "lotInfo.isActive": true };
            if (minPrice || maxPrice) {
                baseProductMatch["lotInfo.estimatePrice"] = {};
                if (minPrice) baseProductMatch["lotInfo.estimatePrice"].$gte = Number(minPrice);
                if (maxPrice) baseProductMatch["lotInfo.estimatePrice"].$lte = Number(maxPrice);
            }

            const pipeline = [
                // Match auction
                {
                    $match: {
                        _id: new mongoose.Types.ObjectId(req._id),
                        isActive: true
                    }
                },

                // Unwind lot array
                {
                    $unwind: {
                        path: "$lotId",
                        preserveNullAndEmptyArrays: false
                    }
                },

                // Lookup lot details
                {
                    $lookup: {
                        from: "db_vsb_lots",
                        localField: "lotId.lotId",
                        foreignField: "_id",
                        as: "lotInfo"
                    }
                },

                {
                    $unwind: {
                        path: "$lotInfo",
                        preserveNullAndEmptyArrays: false
                    }
                },
                //added isActive info here
                {
                    $match: {
                        "lotInfo.isActive": true
                    }
                },

                // Get highest bid for this auction + product
                {
                    $lookup: {
                        from: "db_vsb_bids",
                        let: {
                            auctionId: "$_id",
                            lotId: "$lotInfo._id"
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            {
                                                $eq: [
                                                    "$auctionId",
                                                    "$$auctionId"
                                                ]
                                            },
                                            {
                                                $eq: [
                                                    "$lotId",
                                                    "$$lotId"
                                                ]
                                            }
                                        ]
                                    }
                                }
                            },
                            {
                                $sort: {
                                    bidAmount: -1
                                }
                            },
                            {
                                $limit: 1
                            }
                        ],
                        as: "bidInfo"
                    }
                },

                // Convert bidInfo array to object
                {
                    $unwind: {
                        path: "$bidInfo",
                        preserveNullAndEmptyArrays: true
                    }
                },

                // Current/highest bid
                {
                    $addFields: {
                        currentBid: {
                            $ifNull: [
                                "$bidInfo.bidAmount",
                                0
                            ]
                        }
                    }
                },
            ];

            // Search on lotName
            if (req.searchData) {
                pipeline.push({
                    $match: {
                        "lotInfo.lotName": {
                            $regex: req.searchData,
                            $options: "i"
                        }
                    }
                });
            }

            // Add follow logic if user exists
            if (userId) {
                pipeline.push(
                    {
                        $lookup: {
                            from: "db_vsb_user_follows",
                            let: {
                                lotId: "$lotInfo._id",
                                auctionId: "$_id",
                                userId: userId
                            },
                            pipeline: [
                                {
                                    $match: {
                                        $expr: {
                                            $and: [
                                                { $eq: ["$lotId", "$$lotId"] },
                                                { $eq: ["$auctionId", "$$auctionId"] },
                                                { $eq: ["$userId", "$$userId"] },
                                                { $eq: ["$isFollow", true] }
                                            ]
                                        }
                                    }
                                }
                            ],
                            as: "followData"
                        }
                    },
                    {
                        $addFields: {
                            isFollow: {
                                $gt: [{ $size: "$followData" }, 0]
                            }
                        }
                    }
                );
            } else {
                // Guest user
                pipeline.push({
                    $addFields: {
                        isFollow: false
                    }
                });
            }

            // Final projection (same format + isFollow)
            pipeline.push({
                $project: {
                    _id: "$lotInfo._id",
                    lotName: "$lotInfo.lotName",
                    lotImage: "$lotInfo.lotImage",
                    estimatePrice: "$lotInfo.estimatePrice",
                    reservePrice: "$lotInfo.reservePrice",
                    isActive: "$lotId.isActive",
                    auctionStartDate: "$startDate",
                    auctionEndDate: "$endDate",
                    isFollow: 1,
                    currentBid: 1
                }
            });

            const result = await Auction.aggregate(pipeline);

            return {
                lots: result
            };

        } catch (error) {
            throw new baseError(500, error);
        }
    }


    async productDetails(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const filter = {
                _id: new mongoose.Types.ObjectId(req.id)
            }

            const details = await Product.findOne(filter)
                .populate({
                    path: "sellerId",
                    select: "sellerName sellerPhoto sellerMobile sellerEmail"
                })
                .select("-categoryId -addedBy -modifedBy -addedDate -modifiedDate -sellPrice")
                .lean();

            details.depositPaid = false;
            if (loginDetails) {
                const isFollow = await UserFollow.findOne({
                    productId: req.id,
                    userId: new mongoose.Types.ObjectId(loginDetails?.loginId)
                }).lean();
                details.isFollow = isFollow ? isFollow.isFollow : false;

                const deposit = await Deposit.findOne({ userId: loginDetails._id, status: "paid" });
                details.depositPaid = !!deposit;
            }

            return details;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async auctionLotWeb(req) {
    try {
        const loginDetails = httpContext.get("loginDetails");

        const userId = loginDetails?.loginId
            ? new mongoose.Types.ObjectId(loginDetails.loginId)
            : null;

        const { minPrice, maxPrice } = req;

        const baseLotMatch = { "lotInfo.isActive": true };

        if (minPrice || maxPrice) {
            baseLotMatch["lotInfo.estimatePrice"] = {};
            if (minPrice) baseLotMatch["lotInfo.estimatePrice"].$gte = Number(minPrice);
            if (maxPrice) baseLotMatch["lotInfo.estimatePrice"].$lte = Number(maxPrice);
        }

        const matchStage = {
            _id: new mongoose.Types.ObjectId(req._id),
            isActive: true,
        };

        const pipeline = [
            // Match auction
            { $match: matchStage },

            // One lot per document
            {
                $unwind: {
                    path: "$lotId",
                    preserveNullAndEmptyArrays: false,
                },
            },

            // Lookup lot details
            {
                $lookup: {
                    from: "db_vsb_lots",
                    localField: "lotId.lotId",
                    foreignField: "_id",
                    as: "lotInfo",
                },
            },
            {
                $unwind: {
                    path: "$lotInfo",
                    preserveNullAndEmptyArrays: false,
                },
            },
            { $match: baseLotMatch },

            // Highest bid for this auction + lot
            {
                $lookup: {
                    from: "db_vsb_bids",
                    let: {
                        auctionId: "$_id",
                        lotId: "$lotInfo._id"
                    },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$auctionId", "$$auctionId"] },
                                        { $eq: ["$lotId", "$$lotId"] }   // was $productId
                                    ]
                                }
                            }
                        },
                        { $sort: { bidAmount: -1 } },
                        { $limit: 1 }
                    ],
                    as: "bidInfo"
                }
            },
            {
                $unwind: {
                    path: "$bidInfo",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $addFields: {
                    currentBid: { $ifNull: ["$bidInfo.bidAmount", 0] }
                }
            },

            // Auction status
            {
                $addFields: {
                    auctionStatus: {
                        $switch: {
                            branches: [
                                {
                                    case: { $gt: ["$startDate", "$$NOW"] },
                                    then: "upcoming"
                                },
                                {
                                    case: {
                                        $and: [
                                            { $lte: ["$startDate", "$$NOW"] },
                                            { $gte: ["$endDate", "$$NOW"] }
                                        ]
                                    },
                                    then: "live"
                                },
                                {
                                    case: { $lt: ["$endDate", "$$NOW"] },
                                    then: "past"
                                }
                            ],
                            default: "upcoming"
                        }
                    }
                }
            }
        ];

        // Search on lotName (special characters escaped)
        if (req.searchData) {
            const safeSearch = String(req.searchData).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            pipeline.push({
                $match: {
                    "lotInfo.lotName": { $regex: safeSearch, $options: "i" }
                }
            });
        }

        // Follow logic
        if (userId) {
            pipeline.push(
                {
                    $lookup: {
                        from: "db_vsb_user_follows",
                        let: {
                            lotId: "$lotInfo._id",
                            auctionId: "$_id",
                            userId: userId
                        },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$lotId", "$$lotId"] },
                                            { $eq: ["$auctionId", "$$auctionId"] },
                                            { $eq: ["$userId", "$$userId"] },
                                            { $eq: ["$isFollow", true] },
                                            { $eq: ["$isActive", true] }   // added, same as products
                                        ]
                                    }
                                }
                            }
                        ],
                        as: "followData"
                    }
                },
                {
                    $addFields: {
                        isFollow: { $gt: [{ $size: "$followData" }, 0] }
                    }
                }
            );
        } else {
            pipeline.push({ $addFields: { isFollow: false } });
        }

        // Final response (duplicate keys removed)
        pipeline.push({
            $project: {
                _id: "$lotInfo._id",
                auctionImage: 1,
                title: 1,
                auctionStartDate: "$startDate",
                auctionEndDate: "$endDate",
                streamURL: 1,
                isFollow: 1,

                lotName: "$lotInfo.lotName",
                lotImage: "$lotInfo.lotImage",
                estimatePrice: "$lotInfo.estimatePrice",
                reservePrice: "$lotInfo.reservePrice",
                isActive: "$lotId.isActive",

                currentBid: 1,
                auctionStatus: 1,
            },
        });

        const [result, auction] = await Promise.all([
            Auction.aggregate(pipeline),
            Auction.find(matchStage)
                .select("startDate endDate streamURL title auctionImage")  // removed isFollow
                .lean()
        ]);

        return {
            lots: result,
            auction,
            auctionId: req._id
        };

    } catch (error) {
        throw new baseError(500, error);
    }
}

    // async auctionLotWeb(req) {
    //     try {
    //         const loginDetails = httpContext.get("loginDetails");

    //         const userId = loginDetails?.loginId
    //             ? new mongoose.Types.ObjectId(loginDetails.loginId)
    //             : null;



    //         const { minPrice, maxPrice } = req
    //         const baseProductMatch = { "lotInfo.isActive": true };
    //         if (minPrice || maxPrice) {
    //             baseProductMatch["lotInfo.estimatePrice"] = {};
    //             if (minPrice) baseProductMatch["lotInfo.estimatePrice"].$gte = Number(minPrice);
    //             if (maxPrice) baseProductMatch["lotInfo.estimatePrice"].$lte = Number(maxPrice);
    //         }

    //         const matchStage = {
    //             _id: new mongoose.Types.ObjectId(req._id),
    //             isActive: true,
    //         };

    //         console.log(" matchStage", matchStage);

    //         const pipeline = [
    //             // Match auction
    //             {
    //                 $match: matchStage,
    //             },

    //             // One product per document
    //             {
    //                 $unwind: {
    //                     path: "$lotId",
    //                     preserveNullAndEmptyArrays: false,
    //                 },
    //             },

    //             // Lookup product details
    //             {
    //                 $lookup: {
    //                     from: "db_vsb_lots",
    //                     localField: "lotId.lotId",
    //                     foreignField: "_id",
    //                     as: "lotInfo",
    //                 },
    //             },

    //             {
    //                 $unwind: {
    //                     path: "$lotInfo",
    //                     preserveNullAndEmptyArrays: false,
    //                 },
    //             },
    //             { $match: baseProductMatch },

    //             // Get highest bid for this auction + product
    //             {
    //                 $lookup: {
    //                     from: "db_vsb_bids",
    //                     let: {
    //                         auctionId: "$_id",
    //                         productId: "$lotInfo._id"
    //                     },
    //                     pipeline: [
    //                         {
    //                             $match: {
    //                                 $expr: {
    //                                     $and: [
    //                                         {
    //                                             $eq: [
    //                                                 "$auctionId",
    //                                                 "$$auctionId"
    //                                             ]
    //                                         },
    //                                         {
    //                                             $eq: [
    //                                                 "$productId",
    //                                                 "$$productId"
    //                                             ]
    //                                         }
    //                                     ]
    //                                 }
    //                             }
    //                         },
    //                         {
    //                             $sort: {
    //                                 bidAmount: -1
    //                             }
    //                         },
    //                         {
    //                             $limit: 1
    //                         }
    //                     ],
    //                     as: "bidInfo"
    //                 }
    //             },

    //             // Convert bidInfo array to object
    //             {
    //                 $unwind: {
    //                     path: "$bidInfo",
    //                     preserveNullAndEmptyArrays: true
    //                 }
    //             },

    //             // Current/highest bid
    //             {
    //                 $addFields: {
    //                     currentBid: {
    //                         $ifNull: [
    //                             "$bidInfo.bidAmount",
    //                             0
    //                         ]
    //                     }
    //                 }
    //             },

    //             // Auction status
    //             {
    //                 $addFields: {
    //                     auctionStatus: {
    //                         $switch: {
    //                             branches: [
    //                                 {
    //                                     case: {
    //                                         $gt: [
    //                                             "$startDate",
    //                                             "$$NOW"
    //                                         ]
    //                                     },
    //                                     then: "upcoming"
    //                                 },
    //                                 {
    //                                     case: {
    //                                         $and: [
    //                                             {
    //                                                 $lte: [
    //                                                     "$startDate",
    //                                                     "$$NOW"
    //                                                 ]
    //                                             },
    //                                             {
    //                                                 $gte: [
    //                                                     "$endDate",
    //                                                     "$$NOW"
    //                                                 ]
    //                                             }
    //                                         ]
    //                                     },
    //                                     then: "live"
    //                                 },
    //                                 {
    //                                     case: {
    //                                         $lt: [
    //                                             "$endDate",
    //                                             "$$NOW"
    //                                         ]
    //                                     },
    //                                     then: "past"
    //                                 }
    //                             ],
    //                             default: "upcoming"
    //                         }
    //                     }
    //                 }
    //             }
    //         ];

    //         // Search on lotName
    //         if (req.searchData) {
    //             pipeline.push({
    //                 $match: {
    //                     "lotInfo.lotName": {
    //                         $regex: req.searchData,
    //                         $options: "i"
    //                     }
    //                 }
    //             });
    //         }

    //         // Add follow logic if user exists
    //         if (userId) {
    //             pipeline.push(
    //                 {
    //                     $lookup: {
    //                         from: "db_vsb_user_follows",
    //                         let: {
    //                             lotId: "$lotInfo._id",
    //                             auctionId: "$_id",
    //                             userId: userId
    //                         },
    //                         pipeline: [
    //                             {
    //                                 $match: {
    //                                     $expr: {
    //                                         $and: [
    //                                             { $eq: ["$lotId", "$$lotId"] },
    //                                             { $eq: ["$auctionId", "$$auctionId"] },
    //                                             { $eq: ["$userId", "$$userId"] },
    //                                             { $eq: ["$isFollow", true] }
    //                                         ]
    //                                     }
    //                                 }
    //                             }
    //                         ],
    //                         as: "followData"
    //                     }
    //                 },
    //                 {
    //                     $addFields: {
    //                         isFollow: {
    //                             $gt: [{ $size: "$followData" }, 0]
    //                         }
    //                     }
    //                 }
    //             );
    //         } else {
    //             // Guest user
    //             pipeline.push({
    //                 $addFields: {
    //                     isFollow: false
    //                 }
    //             });
    //         }

    //         // Final response
    //         pipeline.push({
    //             $project: {
    //                 auctionImage: 1,
    //                 title: 1,
    //                 auctionStartDate: "$startDate",
    //                 auctionEndDate: "$endDate",
    //                 isFollow: 1,

    //                 streamURL: "$streamURL",
    //                 _id: "$lotInfo._id",
    //                 lotName: "$lotInfo.lotName",
    //                 lotImage: "$lotInfo.lotImage",
    //                 estimatePrice: "$lotInfo.estimatePrice",
    //                 reservePrice: "$lotInfo.reservePrice",
    //                 isActive: "$lotId.isActive",
    //                 auctionStartDate: "$startDate",
    //                 auctionEndDate: "$endDate",
    //                 isFollow: 1,
    //                 currentBid: 1,
    //                 // Highest bid
    //                 currentBid: 1,
    //                 auctionStatus: 1,
    //             },
    //         });

    //         const [result, auction] = await Promise.all([
    //             Auction.aggregate(pipeline),
    //             Auction.find(matchStage).select("startDate endDate streamURL title auctionImage isFollow").lean()
    //         ])

    //         console.log("result", result)
    //         console.log("auction", auction)

    //         return {
    //             lots: result,
    //             auction: auction,
    //             auctionId: req._id
    //         };

    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }

    async productDetailsWeb(req) {
        try {
            console.log("repo hit")
            const loginDetails = httpContext.get("loginDetails")
            console.log("loginDetails", loginDetails)
            const auctionDetails = await Auction.findOne({
                _id: new mongoose.Types.ObjectId(req.auction_id),
                isActive: true
            })
                .select("startDate endDate")
                .lean();

            if (!auctionDetails) {
                return {
                    productDetails: null,
                    auctionDetails: null
                };
            }
            const now = new Date();

            let auctionStatus;

            if (auctionDetails.startDate > now) {
                auctionStatus = "upcoming";
            } else if (
                auctionDetails.startDate <= now &&
                auctionDetails.endDate >= now
            ) {
                auctionStatus = "live";
            } else if (auctionDetails.endDate < now) {
                auctionStatus = "past";
            }

            auctionDetails.auctionStatus = auctionStatus;
            const productDetails = await Product.findOne({
                _id: new mongoose.Types.ObjectId(req.product_id),
                isActive: true
            })
                .populate({
                    path: "sellerId",
                    select: "sellerName sellerPhoto sellerMobile sellerEmail"
                })
                .select(
                    "-categoryId -addedBy -modifedBy -addedDate -modifiedDate -sellPrice"
                )
                .lean();
            productDetails.isFollow = false;
            productDetails.depositPaid = false;
            console.log("loginDetails", loginDetails)
            if (loginDetails) {
                const isFollow = await UserFollow.findOne({
                    productId: req.product_id,
                    userId: new mongoose.Types.ObjectId(loginDetails?.loginId)
                }).lean();
                console.log("isFollow", isFollow)
                productDetails.isFollow = isFollow ? isFollow.isFollow : false;
                const deposit = await Deposit.findOne({ userId: loginDetails._id, status: "paid" });
                productDetails.depositPaid = !!deposit;
            }


            if (!productDetails) {
                return {
                    productDetails: null,
                    auctionDetails: null
                };
            }


            return {
                productDetails,
                auctionDetails
            };

        } catch (error) {
            throw new baseError(500, error.message);
        }
    }


    async lotDetails(req) {
        try {
            const loginDetails = httpContext.get("loginDetails")
            const filter = {
                _id: new mongoose.Types.ObjectId(req.id),
            }
            const details = await Lot.findOne(filter)
                .select("-lotImage -addedBy -modifedBy -addedDate -modifiedDate -sellPrice")
                .lean();

            if (loginDetails) {
                const isFollow = await UserFollow.findOne({
                    lotId: req.id,
                    auctionId: new mongoose.Types.ObjectId(req.auctionId),
                    userId: new mongoose.Types.ObjectId(loginDetails?.loginId)
                }).lean();
                details.isFollow = isFollow ? isFollow.isFollow : false;
                console.log("isFollow", details.isFollow)
            }
            return details;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async webLotDetails(req) {
        try {
            const auctionDetails = await Auction.findOne({
                _id: new mongoose.Types.ObjectId(req.auctionId),
                isActive: true
            })
                .select("startDate endDate")
                .lean();

            if (!auctionDetails) {
                return {
                    productDetails: null,
                    auctionDetails: null
                };
            }
            const now = new Date();

            let auctionStatus;

            if (auctionDetails.startDate > now) {
                auctionStatus = "upcoming";
            } else if (
                auctionDetails.startDate <= now &&
                auctionDetails.endDate >= now
            ) {
                auctionStatus = "live";
            } else if (auctionDetails.endDate < now) {
                auctionStatus = "past";
            }

            auctionDetails.auctionStatus = auctionStatus;
            const productDetails = await Lot.findOne({
                _id: new mongoose.Types.ObjectId(req.lotId),
                isActive: true
            })
                .populate({
                    path: "productIds",
                    select: "productName productPhotos "
                })
                .select(
                    "-categoryId -addedBy -modifedBy -addedDate -modifiedDate -sellPrice"
                )
                .lean();

            console.log("productDetails", productDetails)

            if (!productDetails) {
                return {
                    productDetails: null,
                    auctionDetails: null
                };
            }

            return {
                productDetails,
                auctionDetails
            };

        } catch (error) {
            throw new baseError(500, error.message);
        }
    }
}

export default new auctionRepository();
