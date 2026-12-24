import baseError from "../../../error/base.error.js";
import UserSelling from "../../user/sellwithUs/sellwithUs.model.js";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";
import mongoose from "mongoose";

class userSellingRespository {

    async userSellingList(req) {
        try {
            const currentPage =
                parseInt(req?.currentPage) || DEFAULT_PAGINATION.CURRENT_PAGE || 1;

            const pageSize =
                parseInt(req?.pageSize) || DEFAULT_PAGINATION.PAGE_SIZE || 10;

            const skip = (currentPage - 1) * pageSize;
            const limit = pageSize;

            const categoryMatch = {};
            if (req.categoryId) {
                categoryMatch.categoryId = new mongoose.Types.ObjectId(req.categoryId);
            }

            const pipeline = [
                {
                    $match: categoryMatch,
                },
                {
                    $lookup: {
                        from: "db_vsb_categories",
                        localField: "categoryId",
                        foreignField: "_id",
                        as: "categoryInfo",
                    },
                },
                {
                    $unwind: {
                        path: "$categoryInfo",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: "db_vsb_user_profiles",
                        localField: "userId",
                        foreignField: "userId",
                        as: "userInfo",
                    },
                },
                {
                    $unwind: {
                        path: "$userInfo",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: "db_vsb_users",
                        localField: "userInfo.userId",
                        foreignField: "_id",
                        as: "user",
                    },
                },
                {
                    $unwind: {
                        path: "$user",
                        preserveNullAndEmptyArrays: true,
                    },
                },
            ];
            if (req.searchData) {
                pipeline.push({
                    $match: {
                        $or: [
                            { "userInfo.mobile": { $regex: req.searchData, $options: "i" } },
                            { "user.fullName": { $regex: req.searchData, $options: "i" } },
                        ],
                    },
                });
            }
            pipeline.push({
                $facet: {
                    data: [
                        {
                            $project: {
                                country: 1,
                                city: 1,
                                listingPeriod: 1,
                                photos: 1,
                                description: 1,
                                isActive: 1,
                                addedDate: 1,
                                categoryName: "$categoryInfo.categoryName",
                                userMobile: "$userInfo.mobile",
                                userName: "$user.fullName",
                                isListed: 1,
                                requestStatus: 1,
                                adminMessage: 1,
                            },
                        },
                        { $skip: skip },
                        { $limit: limit },
                    ],
                    totalCount: [
                        { $count: "count" }
                    ],
                },
            });

            const result = await UserSelling.aggregate(pipeline);

            const data = result[0].data;
            const totalCount = result[0].totalCount[0]?.count || 0;
            const totalPages = Math.ceil(totalCount / pageSize);

            return {
                data,
                totalPages,
            };

        } catch (error) {
            throw new baseError(500, error.message || error);
        }
    }

    async markListed(req) {
        try {
            const filter = {
                _id: new mongoose.Types.ObjectId(req.id)
            }
            const updateData = {
                isListed: true
            }
            const updateQuery = await UserSelling.findOneAndUpdate(filter, updateData);
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async updateRequestStatus(req) {
        try {
            const updated = await UserSelling.findByIdAndUpdate(
                req.id,
                {
                    requestStatus: req.status,
                    adminMessage: req.message,
                    modifiedDate: new Date()
                },
                { new: true, runValidators: true }
            ).lean();
            return updated;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async deleteUserSelling(req){
        try {
            const filter = {
                _id:new mongoose.Types.ObjectId(req.id)
            }
            console.log(filter);
            await UserSelling.deleteOne(filter);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

     async userPrivateSellingList(req) {
        try {
            const currentPage =
                parseInt(req?.currentPage) || DEFAULT_PAGINATION.CURRENT_PAGE || 1;

            const pageSize =
                parseInt(req?.pageSize) || DEFAULT_PAGINATION.PAGE_SIZE || 10;

            const skip = (currentPage - 1) * pageSize;
            const limit = pageSize;

            const categoryMatch = {};
            if (req.categoryId) {
                categoryMatch.categoryId = new mongoose.Types.ObjectId(req.categoryId);
            }

            const pipeline = [
                {
                    $match: {
                        ...categoryMatch,
                        sellType : "Private"
                    }
                    
                },
                {
                    $lookup: {
                        from: "db_vsb_categories",
                        localField: "categoryId",
                        foreignField: "_id",
                        as: "categoryInfo",
                    },
                },
                {
                    $unwind: {
                        path: "$categoryInfo",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: "db_vsb_user_profiles",
                        localField: "userId",
                        foreignField: "userId",
                        as: "userInfo",
                    },
                },
                {
                    $unwind: {
                        path: "$userInfo",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: "db_vsb_users",
                        localField: "userInfo.userId",
                        foreignField: "_id",
                        as: "user",
                    },
                },
                {
                    $unwind: {
                        path: "$user",
                        preserveNullAndEmptyArrays: true,
                    },
                },
            ];
            if (req.searchData) {
                pipeline.push({
                    $match: {
                        $or: [
                            { "userInfo.mobile": { $regex: req.searchData, $options: "i" } },
                            { "user.fullName": { $regex: req.searchData, $options: "i" } },
                        ],
                    },
                });
            }
            pipeline.push({
                $facet: {
                    data: [
                        {
                            $project: {
                                country: 1,
                                city: 1,
                                listingPeriod: 1,
                                photos: 1,
                                description: 1,
                                isActive: 1,
                                addedDate: 1,
                                categoryName: "$categoryInfo.categoryName",
                                userMobile: "$userInfo.mobile",
                                userName: "$user.fullName",
                                isListed: 1,
                                requestStatus: 1,
                                adminMessage: 1,
                                sellType : 1,
                            },
                        },
                        { $skip: skip },
                        { $limit: limit },
                    ],
                    totalCount: [
                        { $count: "count" }
                    ],
                },
            });

            const result = await UserSelling.aggregate(pipeline);

            const data = result[0].data;
            const totalCount = result[0].totalCount[0]?.count || 0;
            const totalPages = Math.ceil(totalCount / pageSize);

            return {
                data,
                totalPages,
            };

        } catch (error) {
            throw new baseError(500, error.message || error);
        }
    }

    async deletePrivateSelling(req){
        try {
            const filter = {
                _id:new mongoose.Types.ObjectId(req.id)
            }
            console.log(filter);
            await UserSelling.deleteOne(filter);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
    
    
}
export default new userSellingRespository();