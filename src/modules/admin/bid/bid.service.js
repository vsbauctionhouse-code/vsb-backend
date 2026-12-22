import bidRepository from "./bid.repository.js";
import baseError from "../../../error/base.error.js";

class bidService{
    async allBidsOnProductByAuction(req){
        try {
            const bids = await bidRepository.allBidsOnProductByAuction(req);
            console.log(bids);
            return bids;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async stopBidOnProductInAuction(req){
        try {
            const stop = await bidRepository.stopBidOnProductInAuction(req);
            return stop;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
    async winners(req){
        try {
            const winners = await bidRepository.winners(req);
            return winners;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new bidService();