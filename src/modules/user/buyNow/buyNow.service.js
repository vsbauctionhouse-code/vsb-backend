import buyNowRepository from "./buyNow.repository.js";
import baseError from "../../../error/base.error.js";
import buyNowRouter from "./buyNow.routes.js";
class buyNowService{

    async getBuyNow(req){
        try {
            const getBuyNow = await buyNowRepository.getBuyNow(req);
            return getBuyNow;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async addUserPurchase(req){
        try {
            const addUserPurchase = await buyNowRepository.addUserPurchase(req);
            return addUserPurchase;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async updateOrderStatus(req){
        try {
            const update = await buyNowRepository.updateOrderStatus(req);
            return update;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async productSellPrice(req){
        try {
            const sellPrice = await buyNowRepository.productSellPrice(req);
            return sellPrice;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async addPayment(req){
        try {
            const addPayment = await buyNowRepository.addPayment(req);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async updatePayment(req){
        try {
            const updatePayment = await buyNowRepository.updatePayment(req);
            return updatePayment;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async removeItem(req){
        try {
            const remove = await buyNowRepository.removeItem(req);
            return remove;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async purchaseHistory(req){
        try {
            const purchaseHistory = await buyNowRepository.purchaseHistory(req);
            return purchaseHistory;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async purchaseHistoryWeb(req){
        try {
            const purchaseHistory = await buyNowRepository.purchaseHistoryWeb(req);
            return purchaseHistory;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async updateCart(req){
        try {
            const products = await buyNowRepository.updateCart(req);
            return products;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async getUserInfo(req){
        try {
            const user = await buyNowRepository.getUserInfo(req);
            return user;
        } catch (error) {
            throw error;
        }
    }

    async getOrderDetails(orderId){
        try {
            const order = await buyNowRepository.getOrderWithDetails(orderId);
            return order;
        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new buyNowService();