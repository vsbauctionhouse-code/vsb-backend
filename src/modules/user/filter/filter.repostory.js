import Auction from "../../admin/auction/auction.model.js";
import SellProduct from "../../admin/sellProduct/sellProduct.model.js";
import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import Product from "../../admin/products/product.model.js";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";

class filterRepository {

    //filter for homeScreen
    async filterProducts(req) {
        try {


            const currentPage = Number(req?.currentPage) > 0
                ? Number(req.currentPage)
                : DEFAULT_PAGINATION.CURRENT_PAGE;

            const pageSize = Number(req?.pageSize) > 0
                ? Number(req.pageSize)
                : DEFAULT_PAGINATION.PAGE_SIZE;

            const LIMIT = pageSize;
            const SKIP = (currentPage - 1) * pageSize;
            console.log('pagination input:', req?.currentPage, req?.pageSize, typeof req?.currentPage);
            const {
                categoryId,
                subCategoryId, //ADDED
                minPrice,
                maxPrice,
                sort = 1,
                type,
                startDate,
                sortBy
            } = req;

            console.log(req)

            const priceSort = sort == -1 ? -1 : 1;
            const now = new Date();

            // Today's date range
            const todayStart = new Date(new Date().setHours(0, 0, 0, 0));
            const todayEnd = new Date(new Date().setHours(23, 59, 59, 999));

            // -----------------------------------------------
            // Auction-level match
            // -----------------------------------------------
            const auctionMatch = { isActive: true };

            const hasType = type && type.length > 0;
            const isLive = hasType && type.includes("LIVE");
            const isUpcoming = hasType && type.includes("UPCOMING");
            const isPast = hasType && type.includes("PAST");
            const isBuyNow = hasType && type.includes("BUYNOW");
            const isAuction = isLive || isUpcoming || isPast;
            if (isLive || isUpcoming || isPast) {
                const auctionTypeConditions = [];

                if (isLive) {
                    auctionTypeConditions.push({
                        startDate: { $lte: now },
                        endDate: { $gte: now },
                        isActive: true,
                    });
                }
                if (isUpcoming) {
                    auctionTypeConditions.push({
                        startDate: { $gt: now },
                    });
                }
                if (isPast) {
                    auctionTypeConditions.push({
                        endDate: { $lt: now },
                    });
                }

                if (auctionTypeConditions.length > 1) {
                    auctionMatch.$or = auctionTypeConditions;
                } else {
                    Object.assign(auctionMatch, auctionTypeConditions[0]);
                }
            }

            if (startDate) {
                auctionMatch.startDate = { $gte: new Date(startDate) };
            }

            if (sortBy === "END-SOON") {
                auctionMatch.endDate = {
                    $gte: todayStart,
                    $lte: todayEnd,
                };
            }

            if (sortBy === "NEW-LISTED") {
                auctionMatch.addedDate = {
                    $gte: todayStart,
                    $lte: todayEnd,
                };
            }

            // -----------------------------------------------
            // Product-level match
            // -----------------------------------------------
            const baseProductMatch = { "productInfo.isActive": true };

            if (categoryId && categoryId.length > 0) {
                baseProductMatch["productInfo.categoryId"] = {
                    $in: categoryId.map((id) => new mongoose.Types.ObjectId(id)),
                };
            }

            //ADDED subCategory filter
            if (subCategoryId && subCategoryId.length > 0) {
                baseProductMatch["productInfo.subCategoryId"] = {
                    $in: subCategoryId.map((id) => new mongoose.Types.ObjectId(id)),
                };
            }

            // Auction price filter
            const auctionProductMatch = { ...baseProductMatch };
            if (minPrice || maxPrice) {
                auctionProductMatch["productInfo.estimatePrice"] = {};
                if (minPrice) auctionProductMatch["productInfo.estimatePrice"].$gte = Number(minPrice);
                if (maxPrice) auctionProductMatch["productInfo.estimatePrice"].$lte = Number(maxPrice);
            }

            // BuyNow price filter
            const buyNowProductMatch = { ...baseProductMatch };
            if (minPrice || maxPrice) {
                buyNowProductMatch["productInfo.sellPrice"] = {};
                if (minPrice) buyNowProductMatch["productInfo.sellPrice"].$gte = Number(minPrice);
                if (maxPrice) buyNowProductMatch["productInfo.sellPrice"].$lte = Number(maxPrice);
            }

            // -----------------------------------------------
            // Sort logic
            // -----------------------------------------------
            const getSortStage = (source) => {
                if (sortBy === "END-SOON" && source === "AUCTION") {
                    return { $sort: { endDate: 1 } };
                }
                if (sortBy === "NEW-LISTED") {
                    return { $sort: { addedDate: -1 } };
                }
                return { $sort: { sellPrice: priceSort } };
            };

            // -----------------------------------------------
            // Auction Pipeline
            // -----------------------------------------------
            const auctionPipeline = [
                { $match: auctionMatch },

                { $unwind: { path: "$productId", preserveNullAndEmptyArrays: false } },

                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productId.productId",
                        foreignField: "_id",
                        as: "productInfo",
                    },
                },

                { $unwind: { path: "$productInfo", preserveNullAndEmptyArrays: false } },

                { $match: auctionProductMatch },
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

                {
                    $project: {
                        _id: "$productInfo._id",
                        productName: "$productInfo.productName",
                        productPhotos: "$productInfo.productPhotos",
                        estimatePrice: "$productInfo.estimatePrice",
                        reservePrice: "$productInfo.reservePrice",
                        sellPrice: "$productInfo.sellPrice",
                        categoryId : "$productInfo.categoryId",
                        // source: { $literal: "AUCTION" },
                        source: {
                            $cond: [
                                {
                                    $and: [
                                        { $lte: ["$startDate", now] },
                                        { $gte: ["$endDate", now] }
                                    ]
                                },
                                "LIVE",
                                {
                                    $cond: [
                                        { $gt: ["$startDate", now] },
                                        "UPCOMING",
                                        "PAST"
                                    ]
                                }
                            ]
                        },
                        endDate: 1,
                        auctionId: "$_id",
                        isActive: "$productId.isActive",
                        currentBid: 1
                    },
                },

                getSortStage("AUCTION"),
            ];

            // -----------------------------------------------
            // BuyNow Pipeline
            // -----------------------------------------------
            const buyNowPipeline = [
                { $match: { isActive: true } },

                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productIds.productId",
                        foreignField: "_id",
                        as: "productInfo",
                    },
                },

                { $unwind: { path: "$productInfo", preserveNullAndEmptyArrays: false } },

                { $match: buyNowProductMatch },



                {
                    $project: {
                        _id: "$productInfo._id",
                        productName: "$productInfo.productName",
                        productPhotos: "$productInfo.productPhotos",
                        estimatePrice: "$productInfo.estimatePrice",
                        sellPrice: "$productInfo.sellPrice",
                        source: { $literal: "BUYNOW" },
                    },
                },



                getSortStage("BUYNOW"),
            ];

            // -----------------------------------------------
            // Execute pipelines
            // -----------------------------------------------
            let auctionProducts = [];
            let buyNowProducts = [];

            if (isBuyNow && !isAuction) {
                buyNowProducts = await SellProduct.aggregate(buyNowPipeline);
            } else if (isAuction && !isBuyNow) {
                auctionProducts = await Auction.aggregate(auctionPipeline);
            } else {
                [auctionProducts, buyNowProducts] = await Promise.all([
                    Auction.aggregate(auctionPipeline),
                    SellProduct.aggregate(buyNowPipeline),
                ]);
            }

            // -----------------------------------------------
            // Merge & sort
            // -----------------------------------------------
            let combined = [...auctionProducts, ...buyNowProducts];

            if (sortBy === "END-SOON") {
                combined.sort((a, b) => new Date(a.endDate) - new Date(b.endDate));
            } else if (sortBy === "NEW-LISTED") {
                combined.sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate));
            } else {
                combined.sort((a, b) => priceSort * (a.sellPrice - b.sellPrice));
            }

            const totalCount = combined.length;
            const totalPages = Math.ceil(totalCount / pageSize);
            const paginatedData = combined.slice(SKIP, SKIP + LIMIT);

            return {
                data: paginatedData,
                totalPages,

            };
            // return combined;

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    //filter for auction
    async filterAuctionProducts(req) {
        try {

            const currentPage = Number(req?.currentPage) > 0
                ? Number(req.currentPage)
                : DEFAULT_PAGINATION.CURRENT_PAGE;

            const pageSize = Number(req?.pageSize) > 0
                ? Number(req.pageSize)
                : DEFAULT_PAGINATION.PAGE_SIZE;


            const LIMIT = pageSize;
            const SKIP = (currentPage - 1) * pageSize;
            const {
                auctionId,
                categoryId,
                subCategoryId, //ADDED
                minPrice,
                maxPrice,
                sort = 1,
                sortBy
            } = req;

            const priceSort = sort == -1 ? -1 : 1;

            // -----------------------------------------------
            // Auction Match
            // -----------------------------------------------
            const auctionMatch = {
                _id: new mongoose.Types.ObjectId(auctionId),
                isActive: true
            };

            // -----------------------------------------------
            // Product-level match
            // -----------------------------------------------
            const productMatch = {
                "productInfo.isActive": true
            };

            if (categoryId && categoryId.length > 0) {
                productMatch["productInfo.categoryId"] = {
                    $in: categoryId.map(id => new mongoose.Types.ObjectId(id))
                };
            }

            //ADDED subCategory filter
            if (subCategoryId && subCategoryId.length > 0) {
                productMatch["productInfo.subCategoryId"] = {
                    $in: subCategoryId.map(id => new mongoose.Types.ObjectId(id))
                };
            }

            if (minPrice || maxPrice) {
                productMatch["productInfo.estimatePrice"] = {};
                if (minPrice) productMatch["productInfo.estimatePrice"].$gte = Number(minPrice);
                if (maxPrice) productMatch["productInfo.estimatePrice"].$lte = Number(maxPrice);
            }

            // -----------------------------------------------
            // Sort Stage
            // -----------------------------------------------
            const getSortStage = () => {
                if (sortBy === "END-SOON") {
                    return { $sort: { endDate: 1 } };
                }
                if (sortBy === "NEW-LISTED") {
                    return { $sort: { addedDate: -1 } };
                }
                return { $sort: { sellPrice: priceSort } };
            };

            // -----------------------------------------------
            // Pipeline
            // -----------------------------------------------
            const pipeline = [
                { $match: auctionMatch },

                {
                    $unwind: {
                        path: "$productId",
                        preserveNullAndEmptyArrays: false
                    }
                },

                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productId.productId",
                        foreignField: "_id",
                        as: "productInfo"
                    }
                },

                {
                    $unwind: {
                        path: "$productInfo",
                        preserveNullAndEmptyArrays: false
                    }
                },

                { $match: productMatch },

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
                {
                    $project: {
                        _id: "$productInfo._id",
                        productName: "$productInfo.productName",
                        productPhotos: "$productInfo.productPhotos",
                        estimatePrice: "$productInfo.estimatePrice",
                        sellPrice: "$productInfo.sellPrice",
                        endDate: "$endDate",
                        auctionId: "$_id",
                        currentBid: 1,
                        isActive: "$productId.isActive",
                        source: { $literal: "AUCTION" }
                    }
                },

                getSortStage()
            ];

            const products = await Auction.aggregate(pipeline);


            const totalCount = products.length;
            const totalPages = Math.ceil(totalCount / pageSize);
            const paginatedData = products.slice(SKIP, SKIP + LIMIT);
            console.log(totalPages)

            return {
                data: paginatedData,
                totalPages,

            };

            // return products;

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    //fiter for category
    async filterCategoryOrSubCategoryProduct(req) {
        try {
            const {
                categoryId,
                subCategoryId,
                minPrice,
                maxPrice,
                sort = 1,
                type,
                startDate,
                sortBy
            } = req;

            const priceSort = sort == -1 ? -1 : 1;
            const now = new Date();

            const hasType = type && type.length > 0;
            const isLive = hasType && type.includes("LIVE");
            const isUpcoming = hasType && type.includes("UPCOMING");
            const isPast = hasType && type.includes("PAST");
            const isBuyNow = hasType && type.includes("BUYNOW");
            const isAuction = isLive || isUpcoming || isPast;

            // -----------------------------------------------
            // SORT FUNCTION (FIXED)
            // -----------------------------------------------
            const getSortStage = (source) => {
                if (sortBy === "END-SOON" && source === "AUCTION") {
                    return { $sort: { endDate: 1 } };
                }

                if (sortBy === "NEW-LISTED") {
                    return { $sort: { addedDate: -1 } };
                }

                if (source === "AUCTION") {
                    return { $sort: { estimatePrice: priceSort } };
                }

                return { $sort: { sellPrice: priceSort } };
            };

            // -----------------------------------------------
            // AUCTION MATCH
            // -----------------------------------------------
            const auctionMatch = { isActive: true };

            if (isLive || isUpcoming || isPast) {
                const conditions = [];

                if (isLive) {
                    conditions.push({
                        startDate: { $lte: now },
                        endDate: { $gte: now }
                    });
                }

                if (isUpcoming) {
                    conditions.push({ startDate: { $gt: now } });
                }

                if (isPast) {
                    conditions.push({ endDate: { $lt: now } });
                }

                if (conditions.length > 1) {
                    auctionMatch.$or = conditions;
                } else if (conditions.length === 1) {
                    Object.assign(auctionMatch, conditions[0]);
                }
            }

            if (startDate) {
                auctionMatch.startDate = { $gte: new Date(startDate) };
            }

            // -----------------------------------------------
            // COMMON PRODUCT FILTER
            // -----------------------------------------------
            const productFilter = { "productInfo.isActive": true };

            if (categoryId?.length) {
                productFilter["productInfo.categoryId"] = {
                    $in: categoryId.map(id => new mongoose.Types.ObjectId(id))
                };
            }

            if (subCategoryId?.length) {
                productFilter["productInfo.subCategoryId"] = {
                    $in: subCategoryId.map(id => new mongoose.Types.ObjectId(id))
                };
            }

            // Auction price filter
            const auctionProductMatch = { ...productFilter };
            if (minPrice || maxPrice) {
                auctionProductMatch["productInfo.estimatePrice"] = {};
                if (minPrice) auctionProductMatch["productInfo.estimatePrice"].$gte = Number(minPrice);
                if (maxPrice) auctionProductMatch["productInfo.estimatePrice"].$lte = Number(maxPrice);
            }

            // BuyNow price filter
            const buyNowProductMatch = { ...productFilter };
            if (minPrice || maxPrice) {
                buyNowProductMatch["productInfo.sellPrice"] = {};
                if (minPrice) buyNowProductMatch["productInfo.sellPrice"].$gte = Number(minPrice);
                if (maxPrice) buyNowProductMatch["productInfo.sellPrice"].$lte = Number(maxPrice);
            }

            if (startDate) {
                buyNowProductMatch["productInfo.addedDate"] = {
                    $gte: new Date(startDate)
                };
            }

            // -----------------------------------------------
            // AUCTION PRODUCTS
            // -----------------------------------------------
            let auctionProducts = [];
            if (!isBuyNow) {
                auctionProducts = await Auction.aggregate([
                    { $match: auctionMatch },
                    { $unwind: "$productId" },
                    {
                        $lookup: {
                            from: "db_vsb_products",
                            localField: "productId.productId",
                            foreignField: "_id",
                            as: "productInfo"
                        }
                    },
                    { $unwind: "$productInfo" },
                    { $match: auctionProductMatch },
                    {
                        $addFields: {
                            status: {
                                $switch: {
                                    branches: [
                                        {
                                            case: {
                                                $and: [
                                                    { $lte: ["$startDate", now] },
                                                    { $gte: ["$endDate", now] }
                                                ]
                                            },
                                            then: "LIVE"
                                        },
                                        {
                                            case: { $gt: ["$startDate", now] },
                                            then: "UPCOMING"
                                        },
                                        {
                                            case: { $lt: ["$endDate", now] },
                                            then: "PAST"
                                        }
                                    ],
                                    default: "UNKNOWN"
                                }
                            }
                        }
                    },
                    {
                        $project: {
                            productId: "$productInfo._id",
                            productName: "$productInfo.productName",
                            productPhotos: "$productInfo.productPhotos",
                            estimatePrice: "$productInfo.estimatePrice",
                            sellPrice: "$productInfo.sellPrice",
                            addedDate: "$productInfo.addedDate",
                            source: { $literal: "AUCTION" },
                            endDate: 1,
                            auctionId: "$_id",
                            isActive: "$productId.isActive",
                            status: 1
                        }
                    },
                    getSortStage("AUCTION")
                ]);
            }

            // -----------------------------------------------
            // BUY NOW PRODUCTS
            // -----------------------------------------------
            let buyNowProducts = [];

            if (!isAuction) {
                buyNowProducts = await SellProduct.aggregate([
                    { $match: { isActive: true } },
                    { $unwind: "$productIds" },
                    {
                        $lookup: {
                            from: "db_vsb_products",
                            localField: "productIds.productId",
                            foreignField: "_id",
                            as: "productInfo"
                        }
                    },
                    { $unwind: "$productInfo" },
                    { $match: buyNowProductMatch },
                    {
                        $project: {
                            productId: "$productInfo._id",
                            productName: "$productInfo.productName",
                            productPhotos: "$productInfo.productPhotos",
                            estimatePrice: "$productInfo.estimatePrice",
                            sellPrice: "$productInfo.sellPrice",
                            addedDate: "$productInfo.addedDate",
                            source: { $literal: "BUYNOW" },
                            isActive: "$productIds.isActive"
                        }
                    },
                    getSortStage("BUYNOW")
                ]);
            }

            // -----------------------------------------------
            // MASTER PRODUCTS
            // -----------------------------------------------
            let otherProducts = [];

            if (!hasType) {
                const masterMatch = { isActive: true };

                if (categoryId?.length) {
                    masterMatch.categoryId = {
                        $in: categoryId.map(id => new mongoose.Types.ObjectId(id))
                    };
                }

                if (subCategoryId?.length) {
                    masterMatch.subCategoryId = {
                        $in: subCategoryId.map(id => new mongoose.Types.ObjectId(id))
                    };
                }

                if (minPrice || maxPrice) {
                    masterMatch.sellPrice = {};
                    if (minPrice) masterMatch.sellPrice.$gte = Number(minPrice);
                    if (maxPrice) masterMatch.sellPrice.$lte = Number(maxPrice);
                }

                if (startDate) {
                    masterMatch.addedDate = { $gte: new Date(startDate) };
                }

                const allProducts = await Product.find(masterMatch).lean();

                const [auctionIdsData, buyNowIdsData] = await Promise.all([
                    Auction.aggregate([
                        { $match: { isActive: true } },
                        { $unwind: "$productId" },
                        { $project: { productId: "$productId.productId" } }
                    ]),
                    SellProduct.aggregate([
                        { $match: { isActive: true } },
                        { $unwind: "$productIds" },
                        { $project: { productId: "$productIds.productId" } }
                    ])
                ]);

                const auctionIds = new Set(auctionIdsData.map(p => p.productId.toString()));
                const buyNowIds = new Set(buyNowIdsData.map(p => p.productId.toString()));

                otherProducts = allProducts
                    .filter(p =>
                        !auctionIds.has(p._id.toString()) &&
                        !buyNowIds.has(p._id.toString())
                    )
                    .map(p => ({
                        productId: p._id,
                        productName: p.productName,
                        productPhotos: p.productPhotos,
                        estimatePrice: p.estimatePrice,
                        sellPrice: p.sellPrice,
                        addedDate: p.addedDate,
                        source: "OTHER"
                    }));

                if (sortBy === "NEW-LISTED") {
                    otherProducts.sort((a, b) => new Date(b.addedDate) - new Date(a.addedDate));
                } else {
                    otherProducts.sort((a, b) => priceSort * (a.sellPrice - b.sellPrice));
                }
            }

            // -----------------------------------------------
            // FINAL RESPONSE
            // -----------------------------------------------
            return {
                auction: auctionProducts,
                buyNow: buyNowProducts,
                other: otherProducts
            };

        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new filterRepository();