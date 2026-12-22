import SellProduct from "../../admin/sellProduct/sellProduct.model.js";
import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import Category from "../../admin/category/category.model.js";
import SubCategory from "../../admin/subCategory/subCategory.model.js";
import Product from "../../admin/products/product.model.js";
import Auction from "../../admin/auction/auction.model.js";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";
class categoryRepository {

  async getCategory(req) {
    try {
      const page = Number(req.page) || DEFAULT_PAGINATION.CURRENT_PAGE;
      const pageSize = Number(req.pageSize) || DEFAULT_PAGINATION.PAGE_SIZE;
      const skip = (page - 1) * pageSize;

      const pipeline = [
        // 1. Only active categories
        {
          $match: { isActive: true }
        },

        // 2. Lookup products directly
        {
          $lookup: {
            from: "db_vsb_products",
            let: { categoryId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$categoryId", "$$categoryId"] },
                      { $eq: ["$isActive", true] }
                    ]
                  }
                }
              }
            ],
            as: "products"
          }
        },

        // 3. Count products
        {
          $addFields: {
            totalItems: { $size: "$products" }
          }
        },

        // 4. Search (optional)
        ...(req.searchData
          ? [{
            $match: {
              categoryName: {
                $regex: req.searchData,
                $options: "i"
              }
            }
          }]
          : []),
        {
          $lookup: {
            from: "db_vsb_sub_categories",
            localField: "_id",
            foreignField: "categoryId",
            as: "subCategoryInfo"
          }
        },
        {
          $addFields: {
            isSubCategory: {
              $gt: [{ $size: "$subCategoryInfo" }, 0]
            }
          }
        },

        // 5. Final output
        {
          $project: {
            _id: 0,
            categoryId: "$_id",
            categoryName: 1,
            categoryLogo: 1,
            isSubCategory:1,
            totalItems: 1
          }
        },

        // 6. Paginate + get total count
        {
          $facet: {
            data: [
              { $skip: skip },
              { $limit: pageSize }
            ],
            totalCount: [
              { $count: "count" }
            ]
          }
        }
      ];

      const result = await Category.aggregate(pipeline);
      const data = result[0].data;
      const totalRecords = result[0].totalCount[0]?.count || 0;
      const totalPages = Math.ceil(totalRecords / pageSize);

      return {
        data,
        totalPages
      };

    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async getSubCategory(req) {
    try {
      const categoryId = new mongoose.Types.ObjectId(req.categoryId);
      console.log(categoryId, "id");
      const pipeline = [
        // 1. Match subcategories
        {
          $match: {
            categoryId: categoryId,
            isActive: true
          }
        },

        // 2. Join products
        {
          $lookup: {
            from: "db_vsb_products",
            localField: "_id",
            foreignField: "subCategoryId",
            as: "products"
          }
        },

        // 3. Count only active products
        {
          $addFields: {
            totalItems: {
              $size: {
                $filter: {
                  input: "$products",
                  as: "p",
                  cond: { $eq: ["$$p.isActive", true] }
                }
              }
            }
          }
        },

        // 4. Final output
        {
          $project: {
            _id: 0,
            subCategoryId: "$_id",
            subCategoryName: 1,
            subCategoryLogo: 1,
            totalItems: 1
          }
        },

        // 5. Sort
        {
          $sort: { subCategoryName: 1 }
        }
      ];
      const subCategories = await SubCategory.aggregate(pipeline);
      console.log("subCategory", subCategories);

      return subCategories;

    } catch (error) {
      throw new baseError(500, error);
    }
  }

  async getProducts(req) {
    try {

      let subCategoryId;
      let categoryId;

      // Convert IDs safely
      if (req.subCategoryId) {
        subCategoryId = new mongoose.Types.ObjectId(req.subCategoryId);
      }

      if (req.categoryId) {
        categoryId = new mongoose.Types.ObjectId(req.categoryId);
      }

      // Master product filter
      const matchCondition = { isActive: true };

      if (subCategoryId) {
        matchCondition.subCategoryId = subCategoryId;
      }

      if (categoryId) {
        matchCondition.categoryId = categoryId;
      }

      // Search on productName
      if (req.searchData) {
        matchCondition.productName = {
          $regex: req.searchData,
          $options: "i"
        };
      }

      // 1. Get all products from master
      const products = await Product.find(matchCondition).lean();
      console.log("products" , products)

      const productIds = products.map(p => p._id);

      // 2. Get auction data
      const auctions = await Auction.aggregate([
        { $match: { isActive: true } },
        { $unwind: "$productId" },
        {
          $match: {
            "productId.productId": { $in: productIds }
          }
        }
      ]);

      // 3. Get buyNow data
      const buyNowData = await SellProduct.aggregate([
        { $match: { isActive: true } },
        { $unwind: "$productIds" },
        {
          $match: {
            "productIds.productId": { $in: productIds }
          }
        }
      ]);

      // 4. Create maps
      const auctionMap = new Map();
      const buyNowMap = new Map();

      const now = new Date();

      // Auction mapping with status
      auctions.forEach(a => {
        const pId = a.productId.productId.toString();

        let status = "upcoming";

        if (a.startDate <= now && a.endDate >= now) {
          status = "live";
        } else if (a.endDate < now) {
          status = "past";
        }

        auctionMap.set(pId, {
          auctionId: a._id,
          startDate: a.startDate,
          endDate: a.endDate,
          isActive: a.productId.isActive,
          status: status
        });
      });

      // BuyNow mapping
      buyNowData.forEach(b => {
        const pId = b.productIds.productId.toString();

        buyNowMap.set(pId, {
          isActive: b.productIds.isActive
        });
      });

      // 5. Final distribution
      const auctionProducts = [];
      const buyNowProducts = [];
      const otherProducts = [];

      products.forEach(p => {
        const id = p._id.toString();

        if (auctionMap.has(id)) {
          const auctionInfo = auctionMap.get(id);

          auctionProducts.push({
            ...p,
            auctionId: auctionInfo.auctionId,
            startDate: auctionInfo.startDate,
            endDate: auctionInfo.endDate,
            isActive: auctionInfo.isActive,
            status: auctionInfo.status
          });

        } else if (buyNowMap.has(id)) {
          const buyInfo = buyNowMap.get(id);

          buyNowProducts.push({
            ...p,
            isActive: buyInfo.isActive
          });

        } else {
          otherProducts.push(p);
        }
      });

      return {
        auction: auctionProducts,
        buyNow: buyNowProducts,
        others: otherProducts
      };

    } catch (error) {
      throw new baseError(500, error);
    }
  }
}

export default new categoryRepository();
