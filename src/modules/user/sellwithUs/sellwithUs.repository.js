import UserSelling from "./sellwithUs.model.js";
import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import httpContext from "express-http-context";
import Category from "../../admin/category/category.model.js"
import SubCategory from "../../admin/subCategory/subCategory.model.js";

class sellwithUsRepository {

    async categoryList() {
        try {
            const filter = {
                isActive: true
            }
            const categories = await Category.find(filter).select("categoryName").lean();
            return categories;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async addUserSelling(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const addedData = {
                ...req,
                userId: new mongoose.Types.ObjectId(loginDetails.loginId),
                addedBy: new mongoose.Types.ObjectId(loginDetails.loginId)
            }
            const insertQuery = await UserSelling.create(addedData);
            return insertQuery;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getSubCategory(req) {
        try {
            const filter = {
                isActive: true,
            }
            if (req.categoryId) {
                filter.categoryId = new mongoose.Types.ObjectId(req.categoryId)

            }
            const subCategories = await SubCategory.find(filter).select("subCategoryName").lean();
            return subCategories;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getUserSelling(userId) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            // const addedData = {
            //     ...req,
            //     userId:new mongoose.Types.ObjectId(loginDetails.loginId),
            //     addedBy: new mongoose.Types.ObjectId(loginDetails.loginId)
            // }
            const filter = {
                userId: new mongoose.Types.ObjectId(loginDetails.loginId)
            }
            const insertQuery = await UserSelling.find(filter)
                .populate("categoryId", "categoryName")
                .populate("userId", "fullName email")
                .select("listingPeriod")
                .lean();
            return insertQuery;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async privateSell(req) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const addedData = {
                ...req,
                sellType : "Private",
                userId: new mongoose.Types.ObjectId(loginDetails.loginId),
                addedBy: new mongoose.Types.ObjectId(loginDetails.loginId)
            }
            const insertQuery = await UserSelling.create(addedData);
            return insertQuery;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    // requests of the logged-in user only
    async mySellList({ page, limit }) {
        try {
            const loginDetails = httpContext.get("loginDetails");
            const filter = {
                userId: new mongoose.Types.ObjectId(loginDetails.loginId)
            }
            const [data, totalCount] = await Promise.all([
                UserSelling.find(filter)
                    .populate("categoryId", "categoryName")
                    .sort({ _id: -1 })
                    .skip((page - 1) * limit)
                    .limit(limit)
                    .lean(),
                UserSelling.countDocuments(filter)
            ]);
            return {
                data,
                totalCount,
                totalPages: Math.ceil(totalCount / limit),
                currentPage: page
            };
        } catch (error) {
            throw new baseError(500, error);
        }
    }

}

export default new sellwithUsRepository();