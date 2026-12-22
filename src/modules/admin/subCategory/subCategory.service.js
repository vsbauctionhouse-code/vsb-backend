import baseError from '../../../error/base.error.js';
import subCategoryRepository from "./subCategory.repository.js";

class subCategoryService {

    async addSubCategory(req) {
        try {
            const addSubCategory = await subCategoryRepository.addSubCategory(req);
            return true
        } catch (error) {
            throw new baseError(500, error)
        }
    }

    async updateSubCategory(req) {
        try {
            const update = await subCategoryRepository.updateSubCategory(req);
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getAllSubCategory(req) {
        try {
            const subCategories = await subCategoryRepository.getAllSubCategory(req);
            return subCategories;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async deleteSubCategory(req) {
        try {
            const deleteCategory = await subCategoryRepository.deleteSubCategory(req);
            return true;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async subCategoryByCategoryId(req){
        try {
            const subCategories = await subCategoryRepository.subCategoryByCategoryId(req);
            return subCategories;
        } catch (error) {
            throw new baseError(500,error);
        }
    }

    async isExist(req){
        try {
            const isExist = await subCategoryRepository.isExist(req);
            return isExist;
        } catch (error) {
            throw new baseError(500,error);
        }
    }
}

export default new subCategoryService();