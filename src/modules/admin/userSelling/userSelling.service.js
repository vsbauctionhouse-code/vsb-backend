import baseError from "../../../error/base.error.js";
import userSellingRepository from "./userSelling.repository.js";

class userSellingService{

    async userSellingList(req){
        try {
            const list = await userSellingRepository.userSellingList(req);
            return list;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async markListed(req){
        try {
            const update = await userSellingRepository.markListed(req);
            return update;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async updateRequestStatus(req){
        try {
            const update = await userSellingRepository.updateRequestStatus(req);
            return update;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async deleteUserSelling(req){
        try {
            await userSellingRepository.deleteUserSelling(req);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

      async privateSellingList(req){
        try {
            const list = await userSellingRepository.userPrivateSellingList(req);
            return list;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async deletePrivateSelling(req){
        try {
            await userSellingRepository.deletePrivateSelling(req);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    
    
}

export default new userSellingService();