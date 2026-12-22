import filterRepostory from "./filter.repostory.js";
import baseError from "../../../error/base.error.js";

class filterService {

    async filterProducts(req) {
        try {
            const products = await filterRepostory.filterProducts(req);
            return products;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async filterAuctionProducts(req){
        try {
            const products = await filterRepostory.filterAuctionProducts(req);
            return products;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async filterCategoryOrSubCategoryProduct(req){
        try {
            const products = await filterRepostory.filterCategoryOrSubCategoryProduct(req);
            return products;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new filterService();