import baseError from "../../../error/base.error.js";
import productRepository from "./product.repository.js";

class productService{

    async productList(req){
        try {
            const products = await productRepository.productList(req);
            return products;
        } catch (error) {
            throw new baseError(500,error)
        }
    }
}

export default new productService();