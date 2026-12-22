import baseError from "../../../error/base.error.js";
import Auction from "../../admin/auction/auction.model.js";
import SellProduct from "../../admin/sellProduct/sellProduct.model.js";

class productRepository {
    // async productList(req) {
    //     try {

    //         // -----------------------------------
    //         // Auction Products Pipeline
    //         // -----------------------------------
    //         const auctionPipeline = [
    //             {
    //                 $unwind: {
    //                     path: "$productId",
    //                     preserveNullAndEmptyArrays: true
    //                 }
    //             },
    //             {
    //                 $lookup: {
    //                     from: "db_vsb_products",
    //                     localField: "productId.productId",
    //                     foreignField: "_id",
    //                     as: "productInfo"
    //                 }
    //             },
    //             {
    //                 $unwind: {
    //                     path: "$productInfo",
    //                     preserveNullAndEmptyArrays: true
    //                 }
    //             }
    //         ];

    //         //Search (Auction)
    //         if (req.searchData) {
    //             auctionPipeline.push({
    //                 $match: {
    //                     "productInfo.productName": {
    //                         $regex: req.searchData,
    //                         $options: "i"
    //                     }
    //                 }
    //             });
    //         }

    //         auctionPipeline.push({
    //             $project: {
    //                 auctionId: "$_id",
    //                 productName: "$productInfo.productName",
    //                 productId: "$productInfo._id",
    //                 productPhoto: "$productInfo.productPhotos",
    //                 isActive: "$productId.isActive",
    //                 estimatePrice: "$productInfo.estimatePrice",
    //                 endDate: 1,
    //                 source: { $literal: "AUCTION" }
    //             }
    //         });

    //         const auctionProducts = await Auction.aggregate(auctionPipeline);

    //         // -----------------------------------
    //         // BuyNow Products Pipeline
    //         // -----------------------------------
    //         const sellProductPipeline = [
    //             {
    //                 $unwind: {
    //                     path: "$productIds",
    //                     preserveNullAndEmptyArrays: true
    //                 }
    //             },
    //             {
    //                 $lookup: {
    //                     from: "db_vsb_products",
    //                     localField: "productIds.productId",
    //                     foreignField: "_id",
    //                     as: "productInfo"
    //                 }
    //             },
    //             {
    //                 $unwind: {
    //                     path: "$productInfo",
    //                     preserveNullAndEmptyArrays: true
    //                 }
    //             }
    //         ];

    //         // Search (BuyNow)
    //         if (req.searchData) {
    //             sellProductPipeline.push({
    //                 $match: {
    //                     "productInfo.productName": {
    //                         $regex: req.searchData,
    //                         $options: "i"
    //                     }
    //                 }
    //             });
    //         }

    //         sellProductPipeline.push({
    //             $project: {
    //                 productName: "$productInfo.productName",
    //                 productId: "$productInfo._id",
    //                 productPhoto: "$productInfo.productPhotos",
    //                 isActive: "$productIds.isActive",
    //                 sellPrice: "$productInfo.sellPrice",
    //                 source: { $literal: "BUYNOW" },
    //                 _id: 0
    //             }
    //         });

    //         const sellProducts = await SellProduct.aggregate(sellProductPipeline);

    //         // -----------------------------------
    //         // Combine both
    //         // -----------------------------------
    //         const products = { auction: auctionProducts, buyNow: sellProducts };

    //         return products;

    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }

    async productList(req) {
        try {
            const page = Math.max(parseInt(req.page) || 1, 1);
            const limit = Math.max(parseInt(req.limit) || 10, 1);
            const skip = (page - 1) * limit;

            // -----------------------------------
            // Auction Pipeline
            // -----------------------------------
            const auctionPipeline = [
                {
                    $unwind: {
                        path: "$productId",
                        preserveNullAndEmptyArrays: true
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
                        preserveNullAndEmptyArrays: true
                    }
                }
            ];

            if (req.searchData) {
                auctionPipeline.push({
                    $match: {
                        "productInfo.productName": {
                            $regex: req.searchData,
                            $options: "i"
                        }
                    }
                });
            }

            // Get total auction count
            const auctionCountPipeline = [...auctionPipeline];

            auctionCountPipeline.push({
                $count: "total"
            });

            auctionPipeline.push(
                {
                    $project: {
                        auctionId: "$_id",
                        productName: "$productInfo.productName",
                        productId: "$productInfo._id",
                        productPhoto: "$productInfo.productPhotos",
                        isActive: "$productId.isActive",
                        estimatePrice: "$productInfo.estimatePrice",
                        endDate: 1,
                        source: { $literal: "AUCTION" }
                    }
                },
                {
                    $skip: skip
                },
                {
                    $limit: limit
                }
            );

            // -----------------------------------
            // BuyNow Pipeline
            // -----------------------------------
            const sellProductPipeline = [
                {
                    $unwind: {
                        path: "$productIds",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "db_vsb_products",
                        localField: "productIds.productId",
                        foreignField: "_id",
                        as: "productInfo"
                    }
                },
                {
                    $unwind: {
                        path: "$productInfo",
                        preserveNullAndEmptyArrays: true
                    }
                }
            ];

            if (req.searchData) {
                sellProductPipeline.push({
                    $match: {
                        "productInfo.productName": {
                            $regex: req.searchData,
                            $options: "i"
                        }
                    }
                });
            }

            // Get total BuyNow count
            const sellCountPipeline = [...sellProductPipeline];

            sellCountPipeline.push({
                $count: "total"
            });

            sellProductPipeline.push(
                {
                    $project: {
                        productName: "$productInfo.productName",
                        productId: "$productInfo._id",
                        productPhoto: "$productInfo.productPhotos",
                        isActive: "$productIds.isActive",
                        sellPrice: "$productInfo.sellPrice",
                        source: { $literal: "BUYNOW" },
                        _id: 0
                    }
                },
                {
                    $skip: skip
                },
                {
                    $limit: limit
                }
            );

            // -----------------------------------
            // Execute all queries
            // -----------------------------------
            const [
                auctionProducts,
                auctionCount,
                sellProducts,
                sellCount
            ] = await Promise.all([
                Auction.aggregate(auctionPipeline),
                Auction.aggregate(auctionCountPipeline),
                SellProduct.aggregate(sellProductPipeline),
                SellProduct.aggregate(sellCountPipeline)
            ]);

            const totalAuction = auctionCount[0]?.total || 0;
            const totalBuyNow = sellCount[0]?.total || 0;

            const totalPagesAuction = Math.ceil(totalAuction / limit);
            const totalPagesBuyNow = Math.ceil(totalBuyNow / limit);

            return {
                auction: auctionProducts,
                buyNow: sellProducts,
                totalPage: totalPagesAuction > totalPagesBuyNow ? totalPagesAuction : totalPagesBuyNow
            };

        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new productRepository();
