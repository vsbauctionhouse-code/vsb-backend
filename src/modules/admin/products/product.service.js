import productRepository from "./product.repository.js";
import baseError from "../../../error/base.error.js";
class productService{
    
    async addProduct(req){
        try {
            const addProduct = await productRepository.addProduct(req);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async getAllPoducts(req){
        try {
            const products = await productRepository.getAllProducts(req);
            console.log(products);
            return products;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async updateProductStatus(req){
        try {
            const updateStatus = await productRepository.updateProductStatus(req);
            return updateStatus;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async updateProductDetails(req){
        try {
            const updateProductDetails = await productRepository.updateProductDetails(req);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async productDetails(req){
        try {
            const details = await productRepository.productDetails(req);
            return details;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async productList(req){
        try {
            const list = await productRepository.productList(req);
            return list;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async deleteProduct(req){
        try {
            const deleteProduct = productRepository.deleteProduct(req);
            return true;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new productService();