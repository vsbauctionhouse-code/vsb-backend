import categoryReposiory from "./category.repository.js";
import baseError from "../../../error/base.error.js";
class categoryService {
    async addCategory(req) {
        try {
            const addCategory = await categoryReposiory.addCategory(req);
            if (addCategory) {
                return true;
            } else {
                return false;
            }
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async updateCategory(req) {
        try {
            const updateCategory = await categoryReposiory.updateCategory(req);
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

     async getAllCategory(req){
        try{
            const getAllCategory = await categoryReposiory.getAllCategory(req);
            return getAllCategory;
        }catch(error){
            throw new baseError(500,error);
        }
     }

     async deleteCategory(req){
        try{
            const deleteCategory = await categoryReposiory.deleteCategory(req);
            return deleteCategory;
        }catch(error){
            throw new baseError(500,error);
        }
     }

     async isExist(req){
        try {
            const isExist = await categoryReposiory.isExist(req);
            return isExist;
        } catch (error) {
            throw new baseError(500,error);
        }
     }
}


export default new categoryService();
