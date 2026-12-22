
import Consultation from "../../user/consultation/consultation.model.js";

import baseError from "../../../error/base.error.js";
import mongoose from "mongoose";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";
class consultationRepository {

    async getAllConsultations(req) {
        try {
            const currentPage = req?.currentPage || DEFAULT_PAGINATION.CURRENT_PAGE;
            const pageSize = req?.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

            const LIMIT = pageSize;
            const SKIP = (currentPage - 1) * pageSize;
            const filter = { isDeleted: false };

            const details = await Consultation.find(filter)
                .populate({
                    path: "categoryId",
                    select: "categoryName categoryLogo _id"
                })
                
                .skip(SKIP)
                .limit(LIMIT)
                // .select("-name -phoneNumber -email -query")
                .lean();
                const totalPage = Math.ceil(await Consultation.countDocuments(filter) / pageSize)
            return {
                data : details , 
                totalPage
            };

        } catch (error) {
            throw new baseError(500, error);
        }
    }


    async singleConsultation(req) {
        try {
            const filter = { isDeleted: false, _id: req.id };
            const details = await Consultation.findOne(filter)
                .populate({
                    path: "categoryId",
                    select: "categoryName categoryLogo _id"
                })
                //  .select("-name -phoneNumber -email -query")
                .lean();
            return details;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

}

export default new consultationRepository();
