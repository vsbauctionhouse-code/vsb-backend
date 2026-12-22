import Product from "./product.model.js";
import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import httpContext from "express-http-context";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";
import Auction from "../auction/auction.model.js";
import SellProduct from "../sellProduct/sellProduct.model.js";
import UserFollow from "../../user/follow/follow.model.js";
import UserFavourite from "../../user/favourite/favourite.model.js";
import Lot from "../lot/lot.model.js";

class productRepository {

  async addProduct(req) {
    try {
      const loginDetails = httpContext.get("loginDetails");
      const addData = {
        ...req,
        addedBy: new mongoose.Types.ObjectId(loginDetails._id),
        modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
      };
      const insertQuery = await Product.create(addData);
      return true;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  // async getAllProducts(req) {
  //   try {
  //     const filter = {
  //     };

  //     const currentPage = req?.currentPage || DEFAULT_PAGINATION.CURRENT_PAGE;
  //     const pageSize = req?.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

  //     const SKIP = (currentPage - 1) * pageSize;
  //     const LIMIT = pageSize;


  //     if (req.searchData) {
  //       const s = req.searchData;

  //       if (s.productName) {
  //         filter.productName = {
  //           $regex: s.productName,
  //           $options: "i",
  //         };
  //       }

  //       if (s.categoryId) {
  //         filter.categoryId = new mongoose.Types.ObjectId(s.categoryId);
  //         // OR explicitly:
  //         // filter.categoryId = { $eq: new mongoose.Types.ObjectId(s.categoryId) };
  //       }
  //     }

  //     const products = await Product.find(filter)
  //       .populate({
  //         path: "categoryId",
  //         select: "categoryName",
  //       })
  //       .populate({
  //         path: "subCategoryId",
  //         select: "subCategoryName",
  //       })
  //       .populate({
  //         path: "sellerId",
  //         select: "sellerName",
  //       })
  //       .skip(SKIP)
  //       .limit(LIMIT)
  //       .sort("_id")
  //       .lean();

  //     const totalPages = Math.ceil(
  //       (await Product.countDocuments(filter)) / pageSize,
  //     );

  //     const formattedProducts = products.map((p) => ({
  //       ...p,
  //       categoryName: p.categoryId?.categoryName || null,
  //       subCategoryName: p.subCategoryId?.subCategoryName || null,
  //       sellerName: p.sellerId?.sellerName || null,
  //       productDescription: undefined,
  //       categoryId: undefined,
  //       subCategoryId: undefined,
  //       sellerId: undefined,
  //     }));

  //     const result = {
  //       products: formattedProducts,
  //       totalPages,
  //     };

  //     return result;
  //   } catch (error) {
  //     throw new baseError(500, error);
  //   }
  // }
  async getAllProducts(req) {
    try {
      const filter = {
        // isActive: true
      };

      const currentPage = req?.currentPage || DEFAULT_PAGINATION.CURRENT_PAGE;
      const pageSize = req?.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

      const SKIP = (currentPage - 1) * pageSize;
      const LIMIT = pageSize;

      if (req) {
        if (req.searchData) {
          filter.productName = {
            $regex: req.searchData,
            $options: "i",
          };
        }

        if (req.categoryId && mongoose.Types.ObjectId.isValid(req.categoryId)) {
          filter.categoryId = new mongoose.Types.ObjectId(req.categoryId);
        }
      }
      console.log(filter, "filter");
      const products = await Product.find(filter)
        .populate({
          path: "categoryId",
          select: "categoryName",
        })
        .populate({
          path: "subCategoryId",
          select: "subCategoryName",
        })
        .populate({
          path: "sellerId",
          select: "sellerName",
        })
        .skip(SKIP)
        .limit(LIMIT)
        .sort({ _id: -1 }) // latest first
        .lean();

      const totalCount = await Product.countDocuments(filter);
      const totalPages = Math.ceil(totalCount / pageSize);

      const formattedProducts = products.map((p) => ({
        ...p,
        categoryName: p.categoryId?.categoryName || null,
        subCategoryName: p.subCategoryId?.subCategoryName || null,
        sellerName: p.sellerId?.sellerName || null,
        productDescription: undefined,
        categoryId: undefined,
        subCategoryId: undefined,
        sellerId: undefined,
      }));

      return {
        products: formattedProducts,
        totalPages,
      };

    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async updateProductStatus(req) {
    try {
      const loginDetails = httpContext.get("loginDetails");
      const filter = {
        _id: new mongoose.Types.ObjectId(req.id),
      };

      const { isActive } = await Product.findById(filter).select("isActive").lean();
      const update = {
        isActive: !isActive,
        modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
      };

      const updateQuery = await Product.findByIdAndUpdate(filter, update);
      return true;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async updateProductDetails(payload) {
    try {
      const loginDetails = httpContext.get("loginDetails");

      const { id, ...updateData } = payload;

      const filter = {
        _id: new mongoose.Types.ObjectId(id),
      };

      const update = {
        ...updateData,
        modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
      };

      const updateQuery = await Product.findOneAndUpdate(
        filter,
        { $set: update },
        { new: true },
      );

      return true;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async productDetails(req) {
    try {
      const filter = {
        _id: new mongoose.Types.ObjectId(req.id)
      }

      const details = await Product.findOne(filter)
                                   .populate({path:"categoryId",select:"categoryName"})
                                   .populate({path:"subCategoryId",select:"subCategoryName"})
                                   .lean();
      return details;
    } catch (error) {
      throw new baseError(500, error);
    }
  }

  // async productList(req) {
  //   try {
  //     const filter = {
  //       isActive: true,
  //     }
  //     if (req.searchData) {
  //       filter.productName = {
  //         $regex: req.searchData,
  //         $options: "i"
  //       }
  //     }
  //     if (req.categoryId) {
  //       filter.categoryId = new mongoose.Types.ObjectId(req.categoryId);
  //     }
  //     if (req.subCategoryId) {
  //       filter.subCategoryId = new mongoose.Types.ObjectId(req.subCategoryId);
  //     }
  //     const list = await Product.find(filter).select("productName");
  //     return list;
  //   } catch (error) {
  //     throw new baseError(500, error);
  //   }
  // }
  async productList(req) {
    try {
      const matchStage = {
        isActive: true
      };

      if (req.searchData) {
        matchStage.productName = {
          $regex: req.searchData,
          $options: "i"
        };
      }

      if (req.categoryId) {
        matchStage.categoryId = new mongoose.Types.ObjectId(req.categoryId);
      }

      if (req.subCategoryId) {
        matchStage.subCategoryId = new mongoose.Types.ObjectId(req.subCategoryId);
      }

      const list = await Product.aggregate([
        {
          $match: matchStage
        },

        // Auction usage
        {
          $lookup: {
            from: "db_vsb_auctions",
            let: { productId: "$_id" },
            pipeline: [
              {
                $match: {
                  isActive: true,
                  endDate: { $gte: new Date() }, //ignore for past auction
                  $expr: {
                    $in: ["$$productId", "$productId.productId"]
                  }
                }
              },
              { $limit: 1 }
            ],
            as: "auctionUsage"
          }
        },

        // Lot usage
        {
          $lookup: {
            from: "db_vsb_lots",
            let: { productId: "$_id" },
            pipeline: [
              {
                $match: {
                  isActive: true,
                  $expr: {
                    $in: ["$$productId", "$productIds"]
                  }
                }
              },
              { $limit: 1 }
            ],
            as: "lotUsage"
          }
        },

        // SellProduct usage
        {
          $lookup: {
            from: "db_vsb_sellproducts",
            let: { productId: "$_id" },
            pipeline: [
              {
                $match: {
                  isActive: true,
                  $expr: {
                    $in: ["$$productId", "$productIds.productId"]
                  }
                }
              },
              { $limit: 1 }
            ],
            as: "sellUsage"
          }
        },

        //Compute isUsed
        {
          $addFields: {
            isUsed: {
              $or: [
                { $gt: [{ $size: "$auctionUsage" }, 0] },
                { $gt: [{ $size: "$lotUsage" }, 0] },
                { $gt: [{ $size: "$sellUsage" }, 0] }
              ]
            }
          }
        },
        {
          $sort: {
            isUsed: 1
          }
        },
        //Final fields
        {
          $project: {
            _id: 1,
            productName: 1,
            isUsed: 1
          }
        }
      ]);

      return list;

    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async deleteProduct(req) {
    try {
      const productId = new mongoose.Types.ObjectId(req.productId);

      // //Deactivate Product
      // const product = await Product.findByIdAndUpdate(
      //   productId,
      //   { isActive: false },
      //   { new: true }
      // );
      const product = await Product.findByIdAndDelete(productId);

      if (!product) {
        throw new baseError(404, "Product not found");
      }

      // 2. Remove product from Auction
      await Auction.updateMany(
        { "productId.productId": productId },
        {
          $pull: {
            productId: { productId: productId }
          }
        }
      );

      // 3. Remove product from SellProduct
      await SellProduct.updateMany(
        { "productIds.productId": productId },
        {
          $pull: {
            productIds: { productId: productId }
          }
        }
      );
      //Remove from UserFavourite
      await UserFavourite.updateMany(
        { productId: productId },
        { $set: { isActive: false } }
      );

      //Remove from UserFollow
      await UserFollow.updateMany(
        { productId: productId },
        { $set: { isActive: false } }
      );


      //Remove product from Lot
      await Lot.updateMany(
        { productIds: productId },
        {
          $pull: {
            productIds: productId
          }
        }
      );

      return true;

    } catch (error) {
      throw new baseError(500, error);
    }
  }
}



export default new productRepository();
