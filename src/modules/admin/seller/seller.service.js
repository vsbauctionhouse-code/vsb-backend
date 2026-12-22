import sellerRepository from "./seller.repository.js";
import baseError from "../../../error/base.error.js";
class sellerService {

    async addSeller(req) {
        try {
            const addSeller = await sellerRepository.addSeller(req);
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getAllSeller(req){
        try {
            const sellers = await sellerRepository.getAllSeller(req);
            return sellers;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async updateSellerStatus(req){
        try {
            console.log(req);
            const update = await sellerRepository.updateSellerStatus(req);
            return update;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async updateSeller(req){
        try {
            const update = await sellerRepository.updateSeller(req);
            return update;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async deleteSeller(req){
        try {
            const deleteSeller = await sellerRepository.deleteSeller(req);
            return deleteSeller;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new sellerService();