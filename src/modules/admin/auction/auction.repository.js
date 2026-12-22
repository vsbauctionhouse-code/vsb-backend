import mongoose from "mongoose";
import auctionModel from "./auction.model.js";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";
import baseError from "../../../error/base.error.js";
import httpContext from "express-http-context";
const Auction = auctionModel;
import Product from "../products/product.model.js";
import Lot from "../lot/lot.model.js";
import { Bid } from "../../user/bid/bid.model.js";

class AuctionRepository {

  async addAuction(req) {
    try {
      const loginDetails = httpContext.get("loginDetails");

      const addedData = {
        ...req,
        productId: req.productId.map((p) => ({
          productId: new mongoose.Types.ObjectId(p),
          isActive: true,
        })),
        lotId: req.lotId && req.lotId.length > 0
          ? req.lotId.map((l) => ({
            lotId: new mongoose.Types.ObjectId(l),
            isActive: true,
          }))
          : [],
        addedBy: new mongoose.Types.ObjectId(loginDetails._id),
        modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
      };

      const addAuction = await Auction.create(addedData);
      return addAuction;

    } catch (error) {
      throw error;
    }
  }

  // async getAllAuction(req) {
  //   try {

  //     const currentPage = req?.currentPage || DEFAULT_PAGINATION.CURRENT_PAGE;
  //     const pageSize = req?.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

  //     const LIMIT = pageSize;
  //     const SKIP = (currentPage - 1) * pageSize;
  //     const filter = {
  //     }
  //     if (req.searchData) {
  //       filter.title = {
  //         $regex: req.searchData,
  //         $options: "i"
  //       }
  //     }

  //     const auction = await Auction.find(filter)
  //       // .populate({
  //       //   path: "productId",
  //       //   select: "productName"
  //       // })
  //       // .populate({
  //       //   path: "lotId",
  //       //   select: "lotName"
  //       // })
  //       .sort({ addedDate: -1 })
  //       .skip(SKIP)
  //       .limit(LIMIT)
  //       .lean();

  //     const totalPages = Math.ceil(
  //       await Auction.countDocuments() / pageSize
  //     );
  //     return { auction, totalPages };
  //   } catch (error) {
  //     throw error;
  //   }
  // }

  // async addAuction(req) {
  //   try {
  //     const loginDetails = httpContext.get("loginDetails");

  //     const productIds = req.productId.map(
  //       (p) => new mongoose.Types.ObjectId(p)
  //     );

  //     const addedData = {
  //       ...req,
  //       productId: productIds.map((p) => ({
  //         productId: p,
  //         isActive: true,
  //       })),
  //       lotId: req.lotId && req.lotId.length > 0
  //         ? req.lotId.map((l) => ({
  //           lotId: new mongoose.Types.ObjectId(l),
  //           isActive: true,
  //         }))
  //         : [],
  //       addedBy: new mongoose.Types.ObjectId(loginDetails._id),
  //       modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
  //     };

  //     //Create Auction
  //     const auction = await Auction.create(addedData);

  //     //Mark products as INACTIVE
  //     await Product.updateMany(
  //       { _id: { $in: productIds } },
  //       {
  //         $set: {
  //           status: "INACTIVE",
  //           modifiedDate: new Date(),
  //         },
  //       }
  //     );

  //     return auction;

  //   } catch (error) {
  //     throw error;
  //   }
  // }


  async getAllAuction(req) {
    try {

      const currentPage = req?.currentPage || DEFAULT_PAGINATION.CURRENT_PAGE;
      const pageSize = req?.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

      const LIMIT = pageSize;
      const SKIP = (currentPage - 1) * pageSize;

      const filter = {};

      if (req.searchData) {
        filter.title = {
          $regex: req.searchData,
          $options: "i"
        };
      }

      if (req.type) {
        const now = new Date();

        switch (req.type) {
          case "live":
            filter.startDate = { $lte: now };
            filter.endDate = { $gte: now };
            break;

          case "past":
            filter.endDate = { $lt: now };
            break;

          case "upcoming":
            filter.startDate = { $gt: now };
            break;
        }
      }

      const auction = await Auction.find(filter)
        .sort({ addedDate: -1 })
        .skip(SKIP)
        .limit(LIMIT)
        .lean();

      const totalPages = Math.ceil(
        await Auction.countDocuments(filter) / pageSize
      );

      return { auction, totalPages };

    } catch (error) {
      throw error;
    }
  }

  // async auctionDetails(req) {
  //   try {
  //     const filter = {
  //       _id: new mongoose.Types.ObjectId(req.id)
  //     }

  //     const { productId, lotId } = await Auction.findOne(filter).select("productId.productId lotId.lotId").lean();

  //     const details = await Auction.findOne(filter)
  //       .populate({
  //         path:"productId.productId",
  //         match:{isActive:true}
  //       })
  //       .populate({
  //         path:"lotId.lotId",
  //         match:{isActive:true}
  //       })
  //       .lean();

  //     const auction = {
  //       ...details,
  //       product: details.productId,
  //       lot: details.lotId,
  //       productId: undefined,
  //       lotId: undefined
  //     }

  //     auction.productId = productId.map((p) => p.productId);
  //     auction.lotId = lotId.map((l) => l.lotId);
  //     console.log(auction);
  //     return auction;
  //   } catch (error) {
  //     throw new baseError(500, error);
  //   }
  // }

  async auctionDetails(req) {
    try {
      const filter = {
        _id: new mongoose.Types.ObjectId(req.id)
      }

      const { productId, lotId } = await Auction.findOne(filter).select("productId.productId lotId.lotId").lean();

      const details = await Auction.findOne(filter)
        .populate({
          path: "productId.productId",
          match: { isActive: true }
        })
        .populate({
          path: "lotId.lotId",
          match: { isActive: true }
        })
        .lean();

      console.log(details, "details");

      const activeProducts = details.productId.filter((p) => p.productId != null);
      const activeLots = details.lotId.filter((l) => l.lotId != null);

      const auction = {
        ...details,
        product: activeProducts,
        lot: activeLots,
        productId: undefined,
        lotId: undefined
      }

      auction.productId = productId.map((p) => p.productId);
      auction.lotId = lotId.map((l) => l.lotId);
      console.log(auction);
      return auction;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async updateAuction(req) {
    try {
      const { id, ...updateData } = req;

      const filter = {
        _id: new mongoose.Types.ObjectId(id),
        isActive: true,
      };

      // map productId if provided
      if (updateData.productId) {
        updateData.productId = updateData.productId.map((pid) => ({
          productId: new mongoose.Types.ObjectId(pid),
          isActive: true,
        }));
      }

      // map lotId if provided
      if (updateData.lotId) {
        updateData.lotId = updateData.lotId.map((lid) => ({
          lotId: lid ? new mongoose.Types.ObjectId(lid) : null,
          isActive: true,
        }));
      }

      updateData.modifiedDate = new Date();

      await Auction.findByIdAndUpdate(filter, { $set: updateData });
      return true;

    } catch (error) {
      throw new baseError(500, error);
    }
  }

  // async updateAuction(req) {
  //   try {
  //     const { id, ...updateData } = req;

  //     const auctionId = new mongoose.Types.ObjectId(id);

  //     const filter = {
  //       _id: auctionId,
  //       isActive: true,
  //     };

  //     //Get existing auction
  //     const existingAuction = await Auction.findOne(filter);

  //     if (!existingAuction) {
  //       throw new Error("Auction not found");
  //     }

  //     const oldProductIds = existingAuction.productId.map(p =>
  //       p.productId.toString()
  //     );

  //     let newProductIds = oldProductIds;

  //     // map productId if provided
  //     if (updateData.productId) {
  //       newProductIds = updateData.productId.map(id => id.toString());

  //       updateData.productId = newProductIds.map((pid) => ({
  //         productId: new mongoose.Types.ObjectId(pid),
  //         isActive: true,
  //       }));
  //     }

  //     // map lotId if provided
  //     if (updateData.lotId) {
  //       updateData.lotId = updateData.lotId.map((lid) => ({
  //         lotId: lid ? new mongoose.Types.ObjectId(lid) : null,
  //         isActive: true,
  //       }));
  //     }

  //     updateData.modifiedDate = new Date();

  //     //FIND DIFF
  //     const addedProducts = newProductIds.filter(id => !oldProductIds.includes(id));
  //     const removedProducts = oldProductIds.filter(id => !newProductIds.includes(id));

  //     // Update auction
  //     await Auction.findByIdAndUpdate(auctionId, { $set: updateData });

  //     //  Handle product status

  //     // 1. Newly added → INACTIVE
  //     if (addedProducts.length > 0) {
  //       await Product.updateMany(
  //         { _id: { $in: addedProducts } },
  //         {
  //           $set: {
  //             status: "INACTIVE",
  //             modifiedDate: new Date(),
  //           },
  //         }
  //       );
  //     }

  //     // 2. Removed → ACTIVE again
  //     if (removedProducts.length > 0) {
  //       await Product.updateMany(
  //         { _id: { $in: removedProducts } },
  //         {
  //           $set: {
  //             status: "ACTIVE",
  //             modifiedDate: new Date(),
  //           },
  //         }
  //       );
  //     }

  //     return true;

  //   } catch (error) {
  //     throw new baseError(500, error);
  //   }
  // }

  async updateAuctionStatus(req) {
    try {
      const filter = {
        _id: new mongoose.Types.ObjectId(req.id)
      }
      console.log(filter);
      const { isActive } = await Auction.findOne(filter).select("isActive").lean();
      console.log(isActive);
      const updateData = {
        isActive: !isActive
      }

      const updateStatus = await Auction.findOneAndUpdate(filter, updateData);
      return true;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async checkLotUsageInAuction(lotIds = [], { excludeAuctionId } = {}) {
    try {
      if (!lotIds || lotIds.length === 0) return [];

      const objectIds = lotIds.map(id => new mongoose.Types.ObjectId(id));

      // Fetch lot names
      const lots = await Lot.find({
        _id: { $in: objectIds }
      }).select("_id lotName");

      const lotMap = new Map(
        lots.map(l => [l._id.toString(), l.lotName])
      );

      // Build filter
      const filter = {
        "lotId.lotId": { $in: objectIds },
        isActive: true
      };

      // Exclude current auction (for update)
      if (excludeAuctionId) {
        filter._id = {
          $ne: new mongoose.Types.ObjectId(excludeAuctionId)
        };
      }

      const auctions = await Auction.find(filter).select("title lotId");

      const messages = [];
      const seen = new Set();

      auctions.forEach(auction => {
        auction.lotId.forEach(l => {
          const lid = l.lotId.toString();

          if (lotMap.has(lid) && !seen.has(lid)) {
            seen.add(lid);

            messages.push(
              `${lotMap.get(lid)} already exists in ${auction.title}`
            );
          }
        });
      });

      return messages;

    } catch (error) {
      throw error;
    }
  }

  async deleteAuction(req) {
    try {
      const auctionId = new mongoose.Types.ObjectId(req.auctionId);
      console.log(auctionId);
      await Auction.findByIdAndDelete(auctionId);
      await Bid.deleteOne({ auctionId: auctionId });
      return { _id: auctionId }
    } catch (error) {
      throw new baseError(500, error);
    }
  }

}


export const auctionRepository = new AuctionRepository();
