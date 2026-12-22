import mongoose from 'mongoose';
import Category from './category.model.js'
import baseError from '../../../error/base.error.js';
import httpContext from 'express-http-context';
import SubCategory from "../subCategory/subCategory.model.js";
import Product from "../products/product.model.js";
import Auction from "../auction/auction.model.js";
import SellProduct from "../sellProduct/sellProduct.model.js";
import UserFollow from "../../user/follow/follow.model.js";
import UserFavourite from "../../user/favourite/favourite.model.js";
import Lot from "../lot/lot.model.js";
class categoryReposiory {

    async addCategory(req) {                                        //add categories
        try {
            const loginDetails = httpContext.get("loginDetails");

            const addData = {
                categoryName: req?.categoryName,
                categoryLogo: req?.categoryLogo,
                addedBy: new mongoose.Types.ObjectId(loginDetails._id),
                modifiedBY: new mongoose.Types.ObjectId(loginDetails._id)
            }

            const insertQuery = await Category.create(addData);
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async updateCategory(req) {                                             //update category through id
        try {
            const loginDetails = httpContext.get("loginDetails");

            const filter = {
                _id: req.id
            }
            const modifyData = {
                categoryName: req?.categoryName,
                categoryLogo: req?.categoryLogo,
                modifiedBY: new mongoose.Types.ObjectId(loginDetails._id)
            }

            const updateQuery = await Category.findByIdAndUpdate(filter, modifyData);
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getAllCategory(req) {                                                //get all category
        try {
            const filter = {
                isActive: true,
            }
            if (req.searchData) {
                filter.categoryName = {
                    $regex: req.searchData,
                    $options: "i"
                };
            }
            const getQuery = await Category.find(filter).lean();
            return getQuery;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // async deleteCategory(req) {
    //     try {
    //         const categoryId = new mongoose.Types.ObjectId(req.id);

    //         await Category.findByIdAndUpdate(
    //             categoryId,
    //             { isActive: false }
    //         );
    //         await SubCategory.updateMany(
    //             { categoryId: categoryId },
    //             { isActive: false }
    //         );
    //         await Product.updateMany(
    //             { categoryId: categoryId },
    //             { isActive: false }
    //         );

    //         return true;
    //     } catch (error) {
    //         throw new baseError(500, error);
    //     }
    // }
    // async deleteCategory(req) {
    //     try {
    //         const categoryId = new mongoose.Types.ObjectId(req.id);

    //         const products = await Product.find(
    //             { categoryId: categoryId },
    //             { _id: 1 }
    //         );

    //         const productIds = products.map(p => p._id);

    //         await Category.findByIdAndUpdate(categoryId, {
    //             isActive: false
    //         });

    //         await SubCategory.updateMany(
    //             { categoryId: categoryId },
    //             { isActive: false }
    //         );

    //         await Product.updateMany(
    //             { categoryId: categoryId },
    //             { isActive: false }
    //         );

    //         await Auction.updateMany(
    //             {},
    //             {
    //                 $pull: {
    //                     productId: {
    //                         productId: { $in: productIds }
    //                     }
    //                 }
    //             }
    //         );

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

    //         // Remove from UserFollow
    //         await UserFollow.updateMany(
    //             { productId: { $in: productIds } },
    //             { $set: { isActive: false } }
    //         );

    //         // Remove from Lot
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
    async deleteCategory(req) {
    try {
        const categoryId = new mongoose.Types.ObjectId(req.id);

        // Get all products under this category
        const products = await Product.find(
            { categoryId: categoryId },
            { _id: 1 }
        );

        const productIds = products.map(p => p._id);

        // Delete Category
        await Category.findByIdAndDelete(categoryId);

        // Delete SubCategories
        await SubCategory.deleteMany({ categoryId: categoryId });

        // Delete Products
        await Product.deleteMany({ categoryId: categoryId });

        // Remove product references from Auction
        await Auction.updateMany(
            {},
            {
                $pull: {
                    productId: {
                        productId: { $in: productIds }
                    }
                }
            }
        );

        // Remove product references from SellProduct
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

        // Remove from Lot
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

    async isExist(req) {
        try {
            const filter = {
                categoryName: req.categoryName,
            }
            console.log(filter);
            const categories = await Category.find(filter).lean();
            return categories.length > 0;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

}

export default new categoryReposiory();