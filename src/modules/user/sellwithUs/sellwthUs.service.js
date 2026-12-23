import sellwithUsRepository from "./sellwithUs.repository.js";
import baseError from "../../../error/base.error.js";

class sellwithUsService {

    async categoryList() {
        try {
            const categories = await sellwithUsRepository.categoryList();
            return categories;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async addUserSelling(req) {
        try {
            const addUserSelling = await sellwithUsRepository.addUserSelling(req);
            return addUserSelling;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getSubCategory(req) {
        try {
            const subCategory = await sellwithUsRepository.getSubCategory(req);
            return subCategory;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getUserSelling() {
        try {
            const query = await sellwithUsRepository.getUserSelling()
            return query
        } catch (error) {
            throw new baseError(500, error)
        }
    }

    async privateSelling(req) {
        try {
            const addUserSelling = await sellwithUsRepository.privateSell(req);
            return addUserSelling;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async mySellList(req) {
        try {
            const list = await sellwithUsRepository.mySellList(req);
            return list;
        } catch (error) {
            throw new baseError(500, error);
        }
    }
}

export default new sellwithUsService();