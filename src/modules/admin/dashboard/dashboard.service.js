import dashboardRepository from "./dashboard.repository.js";
import baseError from "../../../error/base.error.js";

class dashboardService{

    async countData(){
        try {
            const countData = await dashboardRepository.countData();
            return countData;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async recentData(){
        try {
            const recentData = await dashboardRepository.recentData();
            return recentData;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async recentLiveAuction(){
        try {
            const liveAuction = await dashboardRepository.recentLiveAuction();
            return liveAuction;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async bidsOnAuction(){
        try {
            const bids = await dashboardRepository.bidsOnAuction();
            return bids;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async auctionRevenue(){
        try {
            const revenue = await dashboardRepository.auctionRevenue();
            return revenue;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new dashboardService();