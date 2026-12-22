
import Restoration from "../../user/restoration/restoration.model.js";

import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";
class restorationRepository {

    async getAllRestorations(req) {
        try {

            const currentPage = req?.currentPage || DEFAULT_PAGINATION.CURRENT_PAGE;
            const pageSize = req?.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

            const LIMIT = pageSize;
            const SKIP = (currentPage - 1) * pageSize;
            const filter = {
                isDeleted: false
            };

            const details = await Restoration.find(filter)
                // .select("-name -phoneNumber -email -description -typeOfService -itemLocation")
                .populate({
                    path: "categoryId",
                    select: "categoryName categoryLogo"
                })
                
                .skip(SKIP)
                .limit(LIMIT)
                .lean();

                const totalPage = Math.ceil(await Restoration.countDocuments(filter) / pageSize)

            return {
                data : details , 
                totalPage
            };

        } catch (error) {
            throw new baseError(500, error.message || error);
        }
    }


    async singleRestoration(req) {
        try {
            const filter = { isDeleted: false, _id: req.id };
            const details = await Restoration.findOne(filter)
                .populate({
                    path: "categoryId",
                    select: "categoryName categoryLogo _id"
                })
                .select("-name -phoneNumber -email -description -typeOfService -itemLocation")
                .lean();
            return details;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

}

export default new restorationRepository();
