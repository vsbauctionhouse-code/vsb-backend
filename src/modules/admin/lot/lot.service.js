import baseError from "../../../error/base.error.js";
import lotRepository from "./lot.repository.js";

class lotService{

    async addLot(req){
        try {
            await lotRepository.addLot(req);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async getLots(req){
        try {
            const lots = await lotRepository.getlots(req);
            return lots;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async updateLotStatus(req){
        try {
            const updateStatus = await lotRepository.updateLotStatus(req);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async lotDetails(req){
        try {
            const lotDetails = await lotRepository.lotDetails(req);
            return lotDetails;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async lotList(req){
        try {
            const lotList = await lotRepository.lotList(req);
            return lotList;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async updateLot(req){
        try {
            const update = await lotRepository.updateLot(req);
            return update;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async deleteLot(req){
        try {
            const deleteLot = await lotRepository.deleteLot(req);
            return deleteLot;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new lotService();