import { Bid, Payment, Deposit } from "./bid.model.js";
import baseError from "../../../error/base.error.js";
import httpContext from "express-http-context";
import mongoose from "mongoose";
import Product from "../../admin/products/product.model.js";
import Lot from "../../admin/lot/lot.model.js";
import GeneralSetting from "../../admin/generalSetting/generalSetting.model.js";
import Auction from "../../admin/auction/auction.model.js";
import { getIO } from "../../../../socket/socket.js";
import UserFollow from "../../user/follow/follow.model.js";
import User from "../auth/auth.model.js";
import userProfile from "../profile/profile.model.js";
class bidRepository {
  async addDeposit(req) {
    try {
      const addData = {
        ...req,
        userId: new mongoose.Types.ObjectId(req.userId),
        createdAt: new Date(),
      };
      const insertQuery = await Deposit.create(addData);
      return true;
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
      const userProfileInfo = await userProfile
        .findOne({ userId: new mongoose.Types.ObjectId(loginDetails.loginId) })
        .lean();
      const user = await User.findOne({
        _id: new mongoose.Types.ObjectId(loginDetails.loginId),
      }).lean();
      console.log(userProfileInfo, user);
      return {
        mobileNo: userProfileInfo?.mobileNo || null,
        fullName: user?.fullName,
        email: user?.email,
      };
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async paymentDetails(req) {
    try {
      const filter = {
        orderId: req,
      };
      const paymentDetails = await Payment.findOne(filter).lean();
      return paymentDetails;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async updatePaymentStatus(req) {
    try {
      const filter = {
        orderId: req.orderId,
      };

      const updateData = {
        ...req,
        modifiedDate: new Date(),
      };

      await Payment.findOneAndUpdate(filter, updateData, { new: true });

      return true;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  // async addBid(req) {
  //     try {
  //         const loginDetails = httpContext.get("loginDetails");

  //         const auctionId = new mongoose.Types.ObjectId(req.auctionId);
  //         const productId = req.productId
  //             ? new mongoose.Types.ObjectId(req.productId)
  //             : null;
  //         const lotId = req.lotId
  //             ? new mongoose.Types.ObjectId(req.lotId)
  //             : null;

  //         const userId = new mongoose.Types.ObjectId(loginDetails.loginId);

  //         // Mark previous highest bids as OUTBID
  //         await Bid.updateMany(
  //             {
  //                 auctionId,
  //                 productId: productId || null,
  //                 lotId: lotId || null,
  //                 isHighest: true
  //             },
  //             {
  //                 $set: {
  //                     isHighest: false,
  //                     status: "OUTBID",
  //                     modifiedDate: new Date()
  //                 }
  //             }
  //         );

  //         //Create new bid
  //         const addData = {
  //             ...req,
  //             auctionId,
  //             productId,
  //             lotId,
  //             userId,
  //             isHighest: true,
  //             status: "ACTIVE",
  //             addedDate: new Date(),
  //             modifiedDate: new Date(),
  //         };

  //         const newBid = await Bid.create(addData);

  //         // Socket Events
  //         const io = getIO();

  //         const roomId = `bid_${auctionId}_${productId || "null"}_${lotId || "null"}`;

  //         // For users
  //         io.to(roomId).emit("newBid", {
  //             message: "New bid placed",
  //             data: newBid.bidAmount,
  //         });

  //         // For admin
  //         io.to("admin_bids").emit("adminNewBid", {
  //             message: "New bid placed",
  //             data: {
  //                 auctionId,
  //                 productId,
  //                 lotId,
  //                 bidAmount: newBid.bidAmount,
  //                 userId: newBid.userId,
  //                 bidId: newBid._id
  //             }
  //         });

  //         //  Get followers (product/lot)
  //         const filter = {
  //             auctionId:auctionId,
  //             isFollow:true
  //         };
  //         if (productId) filter.productId = productId;
  //         if (lotId) filter.lotId = lotId;

  //         const userFcm = await UserFollow.find(filter)
  //             .populate({
  //                 path: "userId",
  //                 select: "fcmToken"
  //             })
  //             .select("userId -_id")
  //             .lean();

  //         //  Extract FCM tokens
  //         const fcmTokens = userFcm
  //             .map(u => u.userId?.fcmToken)
  //             .filter(token => token);

  //         const uniqueTokens = [...new Set(fcmTokens)];

  //         // Get product name
  //         let productName = "";
  //         if (productId) {
  //             const product = await Product.findById(productId)
  //                 .select("productName -_id")
  //                 .lean();

  //             productName = product?.productName || "";
  //         }
  //         //change
  //         if(lotId){
  //             const product = await Lot.findById(lotId)
  //                 .select("lotName -_id")
  //                 .lean();

  //             productName = product?.productName || "";
  //         }

  //         // Get highest bidder
  //         const highestBid = await Bid.findOne({
  //             auctionId,
  //             productId: productId || null,
  //             lotId: lotId || null,
  //             isHighest: true
  //         })
  //             .populate({
  //                 path: "userId",
  //                 select: "fullName -_id"
  //             })
  //             .select("userId bidAmount -_id")
  //             .lean();
  //         console.log(highestBid)
  //         const highestBidderName = highestBid?.userId?.fullName || "";
  //         const highestBidAmount = highestBid?.bidAmount || 0;

  //         // Final Response
  //         return {
  //             productName,
  //             highestBidderName,
  //             highestBidAmount,
  //             users: userFcm.map(u => ({
  //                 userId: u.userId?._id,
  //                 fcmToken: u.userId?.fcmToken
  //             }))
  //         };

  //     } catch (error) {
  //         throw new baseError(500, error.message || error);
  //     }
  // }
  async addBid(req) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const loginDetails = httpContext.get("loginDetails");

      const auctionId = new mongoose.Types.ObjectId(req.auctionId);
      const productId = req.productId
        ? new mongoose.Types.ObjectId(req.productId)
        : null;
      const lotId = req.lotId ? new mongoose.Types.ObjectId(req.lotId) : null;

      const userId = new mongoose.Types.ObjectId(loginDetails.loginId);

      // Check Auction Validity

      const auction = await Auction.findById(auctionId).session(session);

      const now = new Date();
      if (!auction || now < auction.startDate || now > auction.endDate) {
        throw new baseError(400, "Auction is not active");
      }

      // Check Current Highest Bid
      const lastBid = await Bid.findOne({
        auctionId,
        productId: productId || null,
        lotId: lotId || null,
        isHighest: true,
      }).session(session);

      if (lastBid && req.bidAmount <= lastBid.bidAmount) {
        throw new baseError(400, "Bid must be higher than current highest bid");
      }

      // Update Previous Highest Bids

      await Bid.updateMany(
        {
          auctionId,
          productId: productId || null,
          lotId: lotId || null,
          isHighest: true,
        },
        {
          $set: {
            isHighest: false,
            status: "OUTBID",
            modifiedDate: new Date(),
          },
        },
        { session },
      );

      //  Create New Bid

      const addData = {
        ...req,
        auctionId,
        productId,
        lotId,
        userId,
        isHighest: true,
        status: "ACTIVE",
        addedDate: new Date(),
        modifiedDate: new Date(),
      };

      const [newBid] = await Bid.create([addData], { session });
      console.log(newBid, "newBid");

      await session.commitTransaction();
      session.endSession();

      //  Socket Events

      const io = getIO();

      const roomId = `bid_${auctionId}_${productId || "null"}_${lotId || "null"}`;

      io.to(roomId).emit("newBid", {
        message: "New bid placed",
        data: newBid.bidAmount,
      });

      io.to("admin_bids").emit("adminNewBid", {
        message: "New bid placed",
        data: {
          auctionId,
          productId,
          lotId,
          bidAmount: newBid.bidAmount,
          userId: newBid.userId,
          bidId: newBid._id,
        },
      });

      //  Get Followers

      const filter = {
        auctionId,
        isFollow: true,
      };
      if (productId) filter.productId = productId;
      if (lotId) filter.lotId = lotId;

      const userFcm = await UserFollow.find(filter)
        .populate({
          path: "userId",
          select: "fcmToken fullName",
        })
        .select("userId -_id")
        .lean();

      //  Extract Unique Tokens (exclude self)
      console.log("fcm------", userFcm);
      const followers = userFcm
        .map((u) => ({
          userId: u.userId?._id,
          fcmToken: u.userId?.fcmToken,
        }))
        .filter(
          (u) =>
            u.userId && u.fcmToken && u.userId.toString() !== userId.toString(),
        );
      console.log("followers------", followers);

      //  Get Product / Lot Name

      let productName = "";

      if (productId) {
        const product = await Product.findById(productId)
          .select("productName -_id")
          .lean();

        productName = product?.productName || "";
      }

      if (lotId) {
        const lot = await Lot.findById(lotId).select("lotName -_id").lean();

        productName = lot?.lotName || "";
      }

      const user = await User.findById(userId).select("fullName").lean();

      return {
        productName,
        highestBidderName: user?.fullName || "Someone",
        highestBidAmount: newBid.bidAmount,
        fcmTokens: followers.map((f) => f.fcmToken),
        users: followers.map((f) => ({ userId: f.userId })),
      };
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      throw new baseError(500, error.message || error);
    }
  }

  async productReservePrice(req) {
    try {
      const filter = {
        _id: new mongoose.Types.ObjectId(req),
      };

      const { reservePrice } = await Product.findOne(filter)
        .select("reservePrice")
        .lean();
      return reservePrice;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async lotReservePrice(req) {
    try {
      const filter = {
        _id: new mongoose.Types.ObjectId(req),
      };
      console.log(req);
      const { reservePrice } = await Lot.findOne(filter)
        .select("reservePrice")
        .lean();

      return reservePrice;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async productStepBid(req) {
    try {
      const filter = {
        _id: new mongoose.Types.ObjectId(req),
      };
      console.log(req);
      const { stepBid } = await Product.findOne(filter)
        .select("stepBid")
        .lean();
      return stepBid;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async lotStepBid(req) {
    try {
      const filter = {
        _id: new mongoose.Types.ObjectId(req),
      };
      console.log(req);
      const { stepBid } = await Lot.findOne(filter).select("stepBid").lean();
      return stepBid;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async highestBid(req) {
    try {
      console.log(req);
      const filter = {
        auctionId: req.auctionId,
      };

      if (req.productId) {
        filter.productId = req.productId;
      }
      if (req.lotId) {
        filter.lotId = req.lotId;
      }
      console.log(filter, "higests bid");
      const highestBid = await Bid.findOne(filter)
        .sort({ bidAmount: -1 })
        .select("bidAmount")
        .limit(1);

      return highestBid?.bidAmount || 0;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async isDepositPaid(req) {
    try {
      const loginDetails = httpContext.get("loginDetails");
      const filter = {
        userId: new mongoose.Types.ObjectId(loginDetails.loginId),
      };
      const check = await Deposit.find(filter).lean();
      return check.length > 0 ? true : false;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async getDepositAmount() {
    try {
      const { depositAmount } = await GeneralSetting.findOne()
        .select("depositAmount")
        .lean();
      return depositAmount;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  // user bidding list -> all , win , lose

  async userBids(req) {
    try {
      const loginDetails = httpContext.get("loginDetails");

      const userId = new mongoose.Types.ObjectId(loginDetails.loginId);
      const auctionId = new mongoose.Types.ObjectId(req.auctionId);
      const auctionDate = await Auction.find({ _id: auctionId })
        .select("startDate endDate -_id")
        .lean();

      //OVERALL HIGHEST BIDS
      const highestbid = await Bid.aggregate([
        {
          $match: {
            auctionId: auctionId,
          },
        },
        {
          $facet: {
            highestByLot: [
              {
                $match: {
                  lotId: { $exists: true, $ne: null },
                },
              },
              {
                $group: {
                  _id: "$lotId",
                  highestBid: { $max: "$bidAmount" },
                },
              },
            ],
            highestByProduct: [
              {
                $match: {
                  productId: { $exists: true, $ne: null },
                },
              },
              {
                $group: {
                  _id: "$productId",
                  highestBid: { $max: "$bidAmount" },
                },
              },
            ],
          },
        },
      ]);

      //USER HIGHEST BIDS
      const highestBidUser = await Bid.aggregate([
        {
          $match: {
            auctionId: auctionId,
            userId: userId,
          },
        },
        {
          $facet: {
            //USER HIGHEST BY LOT
            highestByLot: [
              {
                $match: {
                  lotId: { $exists: true, $ne: null },
                },
              },
              {
                $group: {
                  _id: "$lotId",
                  highestBid: { $max: "$bidAmount" },
                },
              },
              {
                $lookup: {
                  from: "db_vsb_lots",
                  localField: "_id",
                  foreignField: "_id",
                  as: "lot",
                },
              },
              {
                $unwind: {
                  path: "$lot",
                  preserveNullAndEmptyArrays: true,
                },
              },

              {
                $project: {
                  lotId: "$_id",
                  highestBid: 1,
                  name: "$lot.lotName",
                  photos: "$lot.lotImage",
                },
              },
            ],

            //USER HIGHEST BY PRODUCT
            highestByProduct: [
              {
                $match: {
                  productId: { $exists: true, $ne: null },
                },
              },
              {
                $group: {
                  _id: "$productId",
                  highestBid: { $max: "$bidAmount" },
                },
              },
              {
                $lookup: {
                  from: "db_vsb_products",
                  localField: "_id",
                  foreignField: "_id",
                  as: "product",
                },
              },
              {
                $unwind: {
                  path: "$product",
                  preserveNullAndEmptyArrays: true,
                },
              },
              {
                $project: {
                  productId: "$_id",
                  highestBid: 1,
                  name: "$product.productName",
                  photos: "$product.productPhotos",
                },
              },
            ],
          },
        },
      ]);

      // if (req.searchData) {
      //     pipeline.push({
      //         $match: {
      //             "product.productName": {
      //                 $regex: req.searchData,
      //                 $options: "i",
      //             },
      //         },
      //     });
      // }

      //SAFE DEFAULTS
      const overall = highestbid[0] || {
        highestByLot: [],
        highestByProduct: [],
      };

      const userData = highestBidUser[0] || {
        highestByLot: [],
        highestByProduct: [],
      };

      // CALCULATE LOT STATUS
      const finalLots = (userData.highestByLot || []).map((userLot) => {
        const overallLot = (overall.highestByLot || []).find(
          (l) => l._id.toString() === userLot.lotId.toString(),
        );

        const isWinner =
          overallLot && userLot.highestBid === overallLot.highestBid;

        return {
          type: "LOT",
          lotId: userLot.lotId,
          name: userLot.name,
          photos: userLot.photos,
          yourBid: userLot.highestBid,
          auctionStartTime: auctionDate[0]?.startDate,
          auctionEndTime: auctionDate[0]?.endDate,
          highestBid: overallLot ? overallLot.highestBid : 0,
          status: isWinner ? "YOU WIN" : "YOU LOSS",
        };
      });

      // CALCULATE PRODUCT STATUS
      const finalProducts = (userData.highestByProduct || []).map(
        (userProduct) => {
          const overallProduct = (overall.highestByProduct || []).find(
            (p) => p._id.toString() === userProduct.productId.toString(),
          );

          const isWinner =
            overallProduct &&
            userProduct.highestBid === overallProduct.highestBid;

          return {
            type: "PRODUCT",
            productId: userProduct.productId,
            name: userProduct.name,
            photos: userProduct.photos,
            yourBid: userProduct.highestBid,
            auctionStartTime: auctionDate[0]?.startDate,
            auctionEndTime: auctionDate[0]?.endDate,
            highestBid: overallProduct ? overallProduct.highestBid : 0,
            status: isWinner ? "YOU WIN" : "YOU LOSS",
          };
        },
      );

      //get start and end date of auction

      //FINAL RESULT
      const finalResult = [...finalLots, ...finalProducts];

      let filteredResult = finalResult;

      if (req.searchData) {
        filteredResult = finalResult.filter((item) =>
          item.name?.toLowerCase().includes(req.searchData.toLowerCase()),
        );
      }

      // If no type provided → default ALL
      const type = (req.type || "ALL").toUpperCase();

      if (type === "WIN") {
        return {
          finalResult: filteredResult.filter(
            (item) => item.status === "YOU WIN",
          ),
          auctionDate,
        };
      }

      if (type === "LOSS") {
        return {
          finalResult: filteredResult.filter(
            (item) => item.status === "YOU LOSS",
          ),
          auctionDate,
        };
      }

      // Default → ALL
      return { finalResult: filteredResult, auctionDate };
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async userBidsWeb(req) {
    try {
      const loginDetails = httpContext.get("loginDetails");

      const userId = new mongoose.Types.ObjectId(loginDetails.loginId);
      const auctionId = new mongoose.Types.ObjectId(req.auctionId);
      console.log("auctionId" , auctionId)
      const auctionDate = await Auction.find({ _id: auctionId })
        .select("startDate endDate -_id")
        .lean();
      const auction = await Auction.find({ _id: auctionId })
        .select("startDate endDate streamURL auctionImage title -_id")
        .lean();

      //OVERALL HIGHEST BIDS
      const highestbid = await Bid.aggregate([
        {
          $match: {
            auctionId: auctionId,
          },
        },
        {
          $facet: {
            highestByLot: [
              {
                $match: {
                  lotId: { $exists: true, $ne: null },
                },
              },
              {
                $group: {
                  _id: "$lotId",
                  highestBid: { $max: "$bidAmount" },
                },
              },
            ],
            highestByProduct: [
              {
                $match: {
                  productId: { $exists: true, $ne: null },
                },
              },
              {
                $group: {
                  _id: "$productId",
                  highestBid: { $max: "$bidAmount" },
                },
              },
            ],
          },
        },
      ]);

      //USER HIGHEST BIDS
      const highestBidUser = await Bid.aggregate([
        {
          $match: {
            auctionId: auctionId,
            userId: userId,
          },
        },
        {
          $facet: {
            //USER HIGHEST BY LOT
            highestByLot: [
              {
                $match: {
                  lotId: { $exists: true, $ne: null },
                },
              },
              {
                $group: {
                  _id: "$lotId",
                  highestBid: { $max: "$bidAmount" },
                },
              },
              {
                $lookup: {
                  from: "db_vsb_lots",
                  localField: "_id",
                  foreignField: "_id",
                  as: "lot",
                },
              },
              {
                $unwind: {
                  path: "$lot",
                  preserveNullAndEmptyArrays: true,
                },
              },

              {
                $project: {
                  lotId: "$_id",
                  highestBid: 1,
                  name: "$lot.lotName",
                  photos: "$lot.lotImage",
                },
              },
            ],

            //USER HIGHEST BY PRODUCT
            highestByProduct: [
              {
                $match: {
                  productId: { $exists: true, $ne: null },
                },
              },
              {
                $group: {
                  _id: "$productId",
                  highestBid: { $max: "$bidAmount" },
                },
              },
              {
                $lookup: {
                  from: "db_vsb_products",
                  localField: "_id",
                  foreignField: "_id",
                  as: "product",
                },
              },
              {
                $unwind: {
                  path: "$product",
                  preserveNullAndEmptyArrays: true,
                },
              },
              {
                $project: {
                  productId: "$_id",
                  highestBid: 1,
                  name: "$product.productName",
                  photos: "$product.productPhotos",
                },
              },
            ],
          },
        },
      ]);

      // if (req.searchData) {
      //     pipeline.push({
      //         $match: {
      //             "product.productName": {
      //                 $regex: req.searchData,
      //                 $options: "i",
      //             },
      //         },
      //     });
      // }

      //SAFE DEFAULTS
      const overall = highestbid[0] || {
        highestByLot: [],
        highestByProduct: [],
      };

      const userData = highestBidUser[0] || {
        highestByLot: [],
        highestByProduct: [],
      };

      // CALCULATE LOT STATUS
      const finalLots = (userData.highestByLot || []).map((userLot) => {
        const overallLot = (overall.highestByLot || []).find(
          (l) => l._id.toString() === userLot.lotId.toString(),
        );

        const isWinner =
          overallLot && userLot.highestBid === overallLot.highestBid;

        return {
          type: "LOT",
          lotId: userLot.lotId,
          name: userLot.name,
          photos: userLot.photos,
          yourBid: userLot.highestBid,
          auctionStartTime: auctionDate[0]?.startDate,
          auctionEndTime: auctionDate[0]?.endDate,
          highestBid: overallLot ? overallLot.highestBid : 0,
          status: isWinner ? "YOU WIN" : "YOU LOSS",
        };
      });

      // CALCULATE PRODUCT STATUS
      const finalProducts = (userData.highestByProduct || []).map(
        (userProduct) => {
          const overallProduct = (overall.highestByProduct || []).find(
            (p) => p._id.toString() === userProduct.productId.toString(),
          );

          const isWinner =
            overallProduct &&
            userProduct.highestBid === overallProduct.highestBid;

          return {
            type: "PRODUCT",
            productId: userProduct.productId,
            name: userProduct.name,
            photos: userProduct.photos,
            yourBid: userProduct.highestBid,
            auctionStartTime: auctionDate[0]?.startDate,
            auctionEndTime: auctionDate[0]?.endDate,
            highestBid: overallProduct ? overallProduct.highestBid : 0,
            status: isWinner ? "YOU WIN" : "YOU LOSS",
          };
        },
      );

      //get start and end date of auction

      //FINAL RESULT
      const finalResult = [...finalLots, ...finalProducts];

      let filteredResult = finalResult;

      if (req.searchData) {
        filteredResult = finalResult.filter((item) =>
          item.name?.toLowerCase().includes(req.searchData.toLowerCase()),
        );
      }

      // If no type provided → default ALL
      const type = (req.type || "ALL").toUpperCase();

      if (type === "WIN") {
        return {
          finalResult: filteredResult.filter(
            (item) => item.status === "YOU WIN",
          ),
          auctionDate,
        };
      }

      if (type === "LOSS") {
        return {
          finalResult: filteredResult.filter(
            (item) => item.status === "YOU LOSS",
          ),
          auctionDate,
        };
      }
      console.log("auctionDate", auctionDate);
      console.log("auction", auction);
      // Default → ALL
      return { finalResult: filteredResult, auctionDate, auction };
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async getAuctionIds() {
    try {
      const loginDetails = httpContext.get("loginDetails");
      const filter = {
        userId: new mongoose.Types.ObjectId(loginDetails.loginId),
      };
      const auctionIds = await Bid.distinct("auctionId", filter);
      return auctionIds;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async bidHistory(req) {
    try {
      const filter = {
        auctionId: new mongoose.Types.ObjectId(req.auctionId),
        ...(req.lotId
          ? { lotId: new mongoose.Types.ObjectId(req.lotId) }
          : { productId: new mongoose.Types.ObjectId(req.productId) }),
      };
      console.log(filter);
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
            userName: "$user.fullName",
            userId: "$user._id",
          },
        },
        { $sort: { bidAmount: -1 } },
      ]);

      return bids;
    } catch (error) {
      throw new baseError(500, error);
    }
  }
}

export default new bidRepository();
