import sellProductRepository from "./sellProduct.repository.js";
import baseError from "../../../error/base.error.js";

class sellProductService {

    async addSellProduct(req) {
        try {
            const addSellProduct = await sellProductRepository.addSellProduct(req);
            return addSellProduct;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getSellProducts(req) {
        try {
            const getSellProducts = await sellProductRepository.getSellProducts(req);
            return getSellProducts;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async updateSellProducts(req){
        try {
            const updateSellProducts = await sellProductRepository.updateSellProducts(req);
            return updateSellProducts;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async deleteSellProducts(req){
        try {
            const deleteSellProducts = await sellProductRepository.deleteSellProducts(req);
            return deleteSellProducts;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async productOrder(req){
        try {
            const orders = await sellProductRepository.productOrder(req);
            return orders;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
    
    async orderDetail(req){
        try {
            const details = await sellProductRepository.orderDetail(req);
            return details;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new sellProductService();