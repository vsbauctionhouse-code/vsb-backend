import SubCategory from './subCategory.model.js';
import baseError from '../../../error/base.error.js';
import httpContext from 'express-http-context';
import mongoose from 'mongoose';
import Product from "../products/product.model.js";
import Auction from "../auction/auction.model.js";
import SellProduct from "../sellProduct/sellProduct.model.js";
import UserFollow from "../../user/follow/follow.model.js";
import UserFavourite from "../../user/favourite/favourite.model.js";
import Lot from "../lot/lot.model.js";

class subCategoryRepository {

    async addSubCategory(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            console.log(req)
            const addData = {
                ...req,
                addedBy: new mongoose.Types.ObjectId(loginDetails._id),
                modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
            }
            console.log(addData)
            const insertQuery = await SubCategory.create(addData);
            return true
        } catch (error) {
            throw new baseError(500, error)
        }
    }

    async updateSubCategory(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");

            const filter = {
                _id: new mongoose.Types.ObjectId(req.id)
            }

            const updateData = {
                ...req,
                modifiedBy: new mongoose.Types.ObjectId(loginDetails._id)
            }
            console.log(updateData)
            const updateQuery = await SubCategory.findByIdAndUpdate(filter, updateData);
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getAllSubCategory(req) {
        try {

            const filter = {
                isActive: true,
            }
            if (req.query.categoryId) {
                filter.categoryId = new mongoose.Types.ObjectId(req.query.categoryId);
            }
            if (req.query.searchData) {
                filter.subCategoryName = {
                    $regex: req.searchData,
                    $options: "i"
                }
            }
            console.log(filter)
            const getQuery = await SubCategory.find(filter).lean();
            return getQuery;
        } catch (error) {
            throw new baseError(500, error);
        }
    }


    // async deleteSubCategory(req) {
    //     try {
    //         const subCategoryId = new mongoose.Types.ObjectId(req.id);

    //         // 1. Get all product IDs under this subcategory
    //         const products = await Product.find(
    //             { subCategoryId },
    //             { _id: 1 }
    //         );

    //         const productIds = products.map(p => p._id);

    //         // 2. Deactivate subcategory
    //         const subCategory = await SubCategory.findByIdAndUpdate(
    //             subCategoryId,
    //             { isActive: false },
    //             { new: true }
    //         );

    //         if (!subCategory) {
    //             throw new baseError(404, "SubCategory not found");
    //         }

    //         // 3. Deactivate products
    //         await Product.updateMany(
    //             { subCategoryId },
    //             { isActive: false }
    //         );

    //         // 4. Remove products from Auction
    //         await Auction.updateMany(
    //             { "productId.productId": { $in: productIds } },
    //             {
    //                 $pull: {
    //                     productId: {
    //                         productId: { $in: productIds }
    //                     }
    //                 }
    //             }
    //         );

    //         // 5. Remove products from SellProduct
    //         await SellProduct.updateMany(
    //             { "productIds.productId": { $in: productIds } },
    //             {
    //                 $pull: {
    //                     productIds: {
    //                         productId: { $in: productIds }
    //                     }
    //                 }
    //             }
    //         );

    //         // Remove from UserFavourite
    //         await UserFavourite.updateMany(
    //             { productId: { $in: productIds } },
    //             { $set: { isActive: false } }
    //         );

    //         //Remove from UserFollow
    //         await UserFollow.updateMany(
    //             { productId: { $in: productIds } },
    //             { $set: { isActive: false } }
    //         );

    //         //Remove products from Lot
    //         await Lot.updateMany(
    //             { productIds: { $in: productIds } },
    //             {
    //                 $pull: {
    //                     productIds: { $in: productIds }
    //                 }
    //             }
    //         );


    //         return true;

    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }

    async deleteSubCategory(req) {
        try {
            const subCategoryId = new mongoose.Types.ObjectId(req.id);

            // Get all product IDs under this subcategory
            const products = await Product.find(
                { subCategoryId },
                { _id: 1 }
            );

            const productIds = products.map(p => p._id);

            // Delete SubCategory
            const subCategory = await SubCategory.findByIdAndDelete(subCategoryId);

            if (!subCategory) {
                throw new baseError(404, "SubCategory not found");
            }

            // Delete Products
            await Product.deleteMany({ subCategoryId });

            // Remove products from Auction
            await Auction.updateMany(
                { "productId.productId": { $in: productIds } },
                {
                    $pull: {
                        productId: {
                            productId: { $in: productIds }
                        }
                    }
                }
            );

            // Remove products from SellProduct
            await SellProduct.updateMany(
                { "productIds.productId": { $in: productIds } },
                {
                    $pull: {
                        productIds: {
                            productId: { $in: productIds }
                        }
                    }
                }
            );

            // Delete UserFavourite entries
            await UserFavourite.deleteMany({
                productId: { $in: productIds }
            });

            // Delete UserFollow entries
            await UserFollow.deleteMany({
                productId: { $in: productIds }
            });

            // Remove products from Lot
            await Lot.updateMany(
                { productIds: { $in: productIds } },
                {
                    $pull: {
                        productIds: { $in: productIds }
                    }
                }
            );

            return true;

        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async subCategoryByCategoryId(req) {
        try {
            const filter = {
                isActive: true,
                categoryId: new mongoose.Types.ObjectId(req.categoryId)
            }
            if (req.searchData) {
                filter.subCategoryName = {
                    $regex: req.searchData,
                    $options: "i"
                }
            }
            const subCategories = SubCategory.find(filter).lean();
            return subCategories;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async isExist(req) {
        try {
            const filter = {
                subCategoryName: req.subCategoryName
            }

            const subCategory = await SubCategory.find(filter).lean();
            return subCategory.length > 0;
        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new subCategoryRepository();