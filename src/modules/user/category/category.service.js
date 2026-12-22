import categoryRepository from "./category.repository.js";
import baseError from "../../../error/base.error.js";

class categoryService{

    async getCategory(req){
        try {
            const categories = await categoryRepository.getCategory(req);
            return categories;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async getSubCategory(req){
        try {
            const subCategories = await categoryRepository.getSubCategory(req)
            return subCategories;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async getProducts(req){
        try {
            const products = await categoryRepository.getProducts(req);
            return products;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new categoryService();