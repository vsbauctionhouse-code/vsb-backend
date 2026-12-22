import listingDetailRepository from "./listingDetail.repository.js";
import baseError from "../../../error/base.error.js";

class listingDetailService {
    async addListingDetails(req) {
        try {
            const add = await listingDetailRepository.addListingDetails(req);
            return add;
        } catch (error) {
            throw new baseError(500, error)
        }
    }

    async getListingDetails(req) {
        try {
            const data = await listingDetailRepository.getListingDetails(req);
            return data;
        } catch (error) {
            throw new baseError(500, error)
        }
    }
    async updateListingDetails(req) {
        try {
            await listingDetailRepository.updateListingDetails(req);
            return true;
        } catch (error) {
            throw new baseError(500, error)
        }
    }
}

export default new listingDetailService()