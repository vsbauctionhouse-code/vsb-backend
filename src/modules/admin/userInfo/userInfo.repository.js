import UserProfile from "../../user/profile/profile.model.js";
import UserRegister from "../../user/auth/auth.model.js";
import BuyNow from "../../user/buyNow/buyNow.model.js";
import { Deposit, Bid } from "../../user/bid/bid.model.js";
import Auction from "../auction/auction.model.js";
import UserProduct from "../../user/sellwithUs/sellwithUs.model.js";
import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";
import { Payment } from "../../user/bid/bid.model.js";
class userInfoRepository {

  // async userList(req) {
  //   try {

  //     const currentPage = req.currentPage || DEFAULT_PAGINATION.CURRENT_PAGE;
  //     const pageSize = req.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

  //     const limit = pageSize;
  //     const skip = currentPage*(pageSize - 1);
  //     const matchStage = {isVerified:true};

  //     if (req.searchData) {
  //       matchStage.$or = [
  //         { fullName: { $regex: req.searchData, $options: "i" } },
  //         { email: { $regex: req.searchData, $options: "i" } },
  //         { "profile.mobile": { $regex: req.searchData, $options: "i" } }
  //       ]
  //     }

  //     const userList = await UserRegister.aggregate([
  //       {
  //         $lookup: {
  //           from: "db_vsb_user_profiles",
  //           localField: "_id",
  //           foreignField: "userId",
  //           as: "profile"
  //         }
  //       },
  //       {
  //         $unwind: {
  //           path: "$profile",
  //           preserveNullAndEmptyArrays: true
  //         }
  //       },

  //       { $match: matchStage },

  //       {
  //         $project: {
  //           fullName: 1,
  //           email: 1,
  //           isActive: 1,
  //           fcmToken: 1,

  //           mobile: "$profile.mobile",
  //           profilePhoto: "$profile.profilePhoto"
  //         }
  //       },
  //       {
  //         $limit:{limit}
  //       },
  //       {
  //         $skip:{skip}
  //       }
  //     ]);

  //     return userList;

  //   } catch (error) {
  //     throw new baseError(500, error);
  //   }
  // }

  async userList(req) {
    try {
      console.log(req.pageSize)
      const currentPage = Number(req.currentPage) || DEFAULT_PAGINATION.CURRENT_PAGE;
      const pageSize = req.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

      const limit = Number(pageSize);
      const skip = (currentPage - 1) * pageSize;
      console.log(limit)
      const matchStage = { isVerified: true };

      if (req.searchData) {
        matchStage.$or = [
          { fullName: { $regex: req.searchData, $options: "i" } },
          { email: { $regex: req.searchData, $options: "i" } },
          { "profile.mobile": { $regex: req.searchData, $options: "i" } }
        ];
      }

      const userList = await UserRegister.aggregate([
        {
          $lookup: {
            from: "db_vsb_user_profiles",
            localField: "_id",
            foreignField: "userId",
            as: "profile"
          }
        },
        {
          $unwind: {
            path: "$profile",
            preserveNullAndEmptyArrays: true
          }
        },

        { $match: matchStage },

        {
          $project: {
            fullName: 1,
            email: 1,
            isActive: 1,
            fcmToken: 1,
            mobile: "$profile.mobile",
            profilePhoto: "$profile.profilePhoto"
          }
        },

        { $skip: skip },
        { $limit: limit }
      ]);

      const totalCount = await UserRegister.aggregate([
        {
          $lookup: {
            from: "db_vsb_user_profiles",
            localField: "_id",
            foreignField: "userId",
            as: "profile"
          }
        },
        {
          $unwind: {
            path: "$profile",
            preserveNullAndEmptyArrays: true
          }
        },
        { $match: matchStage },
        { $count: "count" }
      ]);

      const total = totalCount[0]?.count || 0;
      const totalPages = Math.ceil(total / pageSize);

      return {
        userList,
        totalPages,
        currentPage
      };

    } catch (error) {
      throw new baseError(500, error);
    }
  }


  async userDetails(req) {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.userId)) {
        throw new baseError(400, "Invalid userId");
      }

      const userId = new mongoose.Types.ObjectId(req.userId);

      const [
        user,
        userProfile,
        userPurchase,
        userDeposit,
        auctionIds,
        userProducts,
      ] = await Promise.all([

        //  Always fetch user (PRIMARY)
        UserRegister.findById(userId)
          .select("fullName email isActive")
          .lean(),

        //  Optional profile
        UserProfile.findOne({ userId })
          .select("mobile profilePhoto")
          .lean(),

        //  Purchases
        BuyNow.find({ userId, orderStatus: "paid" })
          .populate({
            path: "productId",
            select: "productName productPhotos sellPrice",
          })
          .select("productId deliveryType addedDate")
          .lean(),

        //  Deposits
        Deposit.find({ userId })
          .sort({ addedDate: 1 }) // ensure latest is last
          .select("status")
          .lean(),

        //  Auction IDs
        Bid.distinct("auctionId", { userId }),

        //  User Products
        UserProduct.find({ userId })
          .populate({
            path: "categoryId",
            select: "categoryName",
          })
          .lean(),
      ]);

      console.log(userPurchase, "userPurchase")
      //  Auctions
      const userAuctions = await Auction.find({ _id: { $in: auctionIds } })
        .select("title auctionImage")
        .lean();

      const BASE_URL = process.env.BASE_URL;

      const addBaseUrl = (path) => (path ? `${BASE_URL}${path}` : null);

      return {
        //  Profile (MERGED SAFELY)
        profile: {
          fullName: user?.fullName || null,
          email: user?.email || null,
          isActive: user?.isActive ?? false,
          mobile: userProfile?.mobile || null,
          profilePhoto: addBaseUrl(userProfile?.profilePhoto),
        },

        //  Purchases
        purchases: (userPurchase || []).flatMap((p) => {
          const products = p.productId || [];

          return products.map((product) => ({
            productId: product?._id || null,
            productName: product?.productName || null,
            productPhotos: (product?.productPhotos || []).map(addBaseUrl),
            deliveryType: p?.deliveryType || null,
            addedDate: p?.addedDate || null,
            sellPrice: product?.sellPrice || null
          }));
        }),

        //  Deposits (latest)
        deposits:
          userDeposit && userDeposit.length
            ? { status: userDeposit[userDeposit.length - 1]?.status || null }
            : null,

        //  Auctions
        auctions: (userAuctions || []).map((a) => ({
          id: a?._id || null,
          title: a?.title || null,
          auctionImage: addBaseUrl(a?.auctionImage),
        })),

        //  User Products
        userProducts: (userProducts || []).map((item) => ({
          id: item?._id || null,
          categoryName: item?.categoryId?.categoryName || null,
          description: item?.description || null,
          listingPeriod: item?.listingPeriod || null,
          isActive: item?.isActive ?? false,
          photos: (item.photos || []).map(addBaseUrl),
        })),
      };

    } catch (error) {
      throw new baseError(500, error.message || error);
    }
  }

  async userStatus(req) {
    try {
      const filter = {
        _id: new mongoose.Types.ObjectId(req.userId)
      }
      //previous status
      const { isActive } = await UserRegister.findOne(filter).select("isActive").lean();
      //update sttaus
      const updateData = {
        isActive: !isActive
      }
      const updateQuery = await UserRegister.updateOne(filter, updateData);
      return true;
    } catch (error) {
      throw new baseError(500, error.message || error);
    }
  }


  async paymentHistory(req) {
    try {
      const currentPage = Number(req.currentPage) || DEFAULT_PAGINATION.CURRENT_PAGE;
      const pageSize = req.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

      const limit = Number(pageSize);
      const skip = (currentPage - 1) * pageSize;
      const filter = {
        status: "PAID"
      }
      const paymentHistory = await Payment.find(filter).populate({
        path: "userId",
        select: "fullName email"
      }) .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
      .lean();
      const totalPages = Math.ceil(
        await Payment.countDocuments(filter) / pageSize
      );
      return {data : paymentHistory , totalPages};
    } catch (error) {
      throw error
    }
  }
}

export default new userInfoRepository();
