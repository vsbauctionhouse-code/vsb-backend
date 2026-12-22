import Lot from './lot.model.js';
import baseError from '../../../error/base.error.js'
import httpContext from 'express-http-context';
import mongoose from 'mongoose';
import { DEFAULT_PAGINATION } from '../../../utils/constant.js';
import Product from "../products/product.model.js";
import Auction from "../auction/auction.model.js";

class lotRepository {

    async addLot(req) {
        try {

            const loginDetails = httpContext.get('loginDetails');

            const addData = {
                ...req,
                addedBy: new mongoose.Types.ObjectId(loginDetails._id),
                modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
            }

            const insertQuery = await Lot.create(addData);
            return insertQuery;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // async addLot(req) {
    //     try {
    //         const loginDetails = httpContext.get('loginDetails');

    //         const productIds = (req.productIds || []).map(
    //             id => new mongoose.Types.ObjectId(id)
    //         );

    //         const addData = {
    //             ...req,
    //             productIds,
    //             addedBy: new mongoose.Types.ObjectId(loginDetails._id),
    //             modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
    //         };

    //         //Create Lot
    //         const lot = await Lot.create(addData);

    //         // Update products → INACTIVE
    //         if (productIds.length > 0) {
    //             await Product.updateMany(
    //                 { _id: { $in: productIds } },
    //                 {
    //                     $set: {
    //                         status: "INACTIVE",
    //                         modifiedDate: new Date(),
    //                     },
    //                 }
    //             );
    //         }

    //         return lot;

    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }

    async getlots(req) {
        try {

            const currentPage = req.currentPage || DEFAULT_PAGINATION.CURRENT_PAGE;
            const pageSize = req.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

            const LIMIT = pageSize;
            const SKIP = (currentPage - 1) * pageSize;

            const filter = {};
            if (req.searchData) {
                filter.lotName = {
                    $regex: req.searchData,
                    $options: 'i'
                };
            }

            const sortFilter = {
                addedDate: -1
            }
            const lots = await Lot.find(filter)
                .skip(SKIP)
                .limit(LIMIT)
                .sort(sortFilter)
                .lean();

            const totalPages = Math.ceil(
                await Lot.countDocuments() / pageSize
            );
            return { lots, totalPages };
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async updateLotStatus(req) {
        try {
            const filter = {
                _id: new mongoose.Types.ObjectId(req.id)
            }
            const { isActive } = await Lot.findById(filter).select("isActive").lean();

            const update = {
                isActive: !isActive                  //toglling status
            }

            const updateStatus = await Lot.findByIdAndUpdate(filter, update);
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async lotDetails(req) {
        try {
            const filter = {
                _id: new mongoose.Types.ObjectId(req.id)
            }

            const { productIds } = await Lot.findOne(filter).select("productIds").lean();
            console.log(productIds)
            const lotDetails = await Lot.findOne(filter)
                .populate("productIds")
                .lean();
            const formatted = {
                ...lotDetails,
                product: lotDetails.productIds,
                productIds: undefined
            }
            console.log("lot Details", lotDetails);
            formatted.productIds = productIds;
            return formatted;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

  
    async lotList(req) {
        try {
            const matchStage = {
                isActive: true
            };

            if (req.searchData) {
                matchStage.lotName = {
                    $regex: req.searchData,
                    $options: "i"
                };
            }

            const list = await Lot.aggregate([
                {
                    $match: matchStage
                },
                {
                    $lookup: {
                        from: "db_vsb_auctions",
                        let: { lotId: "$_id" },
                        pipeline: [
                            {
                                $match: {
                                    isActive: true,
                                    endDate: { $gte: new Date() },
                                    $expr: {
                                        $in: ["$$lotId", "$lotId.lotId"]
                                    }
                                }
                            },
                            { $limit: 1 }
                        ],
                        as: "auctionUsage"
                    }
                },
                {
                    $addFields: {
                        isUsed: {
                            $gt: [{ $size: "$auctionUsage" }, 0]
                        }
                    }
                },
                {
                    $sort: {
                        isUsed: 1
                    }
                },
                {
                    $project: {
                        _id: 1,
                        lotName: 1,
                        isUsed: 1
                    }
                }
            ]);

            return list;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async updateLot(req) {
        try {
            const { id, ...updateData } = req;
            const filter = {
                _id: new mongoose.Types.ObjectId(id)
            }
            const updateQuery = await Lot.findByIdAndUpdate(filter, updateData);
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // async updateLot(req) {
    //     try {
    //         const { id, ...updateData } = req;

    //         const lotId = new mongoose.Types.ObjectId(id);

    //         //Get existing lot
    //         const existingLot = await Lot.findById(lotId);

    //         if (!existingLot) {
    //             throw new Error("Lot not found");
    //         }

    //         const oldProductIds = existingLot.productIds.map(id =>
    //             id.toString()
    //         );

    //         let newProductIds = oldProductIds;

    //         // If productIds provided → process diff
    //         if (updateData.productIds) {
    //             newProductIds = updateData.productIds.map(id => id.toString());

    //             updateData.productIds = newProductIds.map(
    //                 id => new mongoose.Types.ObjectId(id)
    //             );
    //         }

    //         updateData.modifiedDate = new Date();

    //         // FIND DIFFERENCE
    //         const addedProducts = newProductIds.filter(id => !oldProductIds.includes(id));
    //         const removedProducts = oldProductIds.filter(id => !newProductIds.includes(id));

    //         //Update lot
    //         await Lot.findByIdAndUpdate(lotId, { $set: updateData });

    //         // . Added → INACTIVE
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

    //         //2. Removed → maybe ACTIVE
    //         if (removedProducts.length > 0) {

    //             //Check if still used in another lot or auction
    //             const stillUsedInLot = await Lot.findOne({
    //                 _id: { $ne: lotId },
    //                 productIds: { $in: removedProducts },
    //                 isActive: true
    //             });

    //             const stillUsedInAuction = await Auction.findOne({
    //                 "productId.productId": { $in: removedProducts },
    //                 isActive: true
    //             });

    //             //Only activate if NOT used anywhere
    //             if (!stillUsedInLot && !stillUsedInAuction) {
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

    async deleteLot(req) {
        try {
            const lotId = new mongoose.Types.ObjectId(req.lotId);
            const deletedLot = await Lot.findByIdAndDelete(lotId);

            if (!deletedLot) {
                throw new baseError(404, "Lot not found");
            }
            await Auction.updateMany(
                { "lotId.lotId": lotId },
                {
                    $pull: {
                        lotId: { lotId: lotId }
                    }
                }
            );
            return true;

        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new lotRepository();