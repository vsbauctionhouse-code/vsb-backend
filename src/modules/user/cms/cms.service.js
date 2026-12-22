import baseError from "../../../error/base.error.js";
import cmsRepository from "./cms.repository.js";

class cmsService {

    async getFaq() {
        try {
            const faq = await cmsRepository.getFaq();
            return faq;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getAboutUs() {
        try {
            const aboutUs = await cmsRepository.getAboutus();
            return aboutUs;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getTerms() {
        try {
            const terms = await cmsRepository.getTerms();
            return terms;
        } catch (error) {
            throw new baseError(500, error);
        }
    }

    async getPrivacyAndPolicy() {
        try {
            const data = await cmsRepository.getPrivacyAndPolicy();
            return data;
        } catch (error) {
            throw error;
        }
    }

    async getListingDetails(req) {
        try {
            const data = await cmsRepository.getListingDetails(req);
            return data;
        } catch (error) {
            throw new baseError(500, error)
        }
    }

    async getBlogList(req) {
        try {
            const data = await cmsRepository.getBlogList(req);
            const result = data.map(data => ({
                ...data,
                blogImage: data.blogImage?.[0]
                    ? process.env.BASE_URL + data.blogImage[0]
                    : ""
            }));
            return result;
        } catch (error) {
            throw error;
        }
    }

    async getBlogById(req) {
        try {
            const data = await cmsRepository.getBlogById(req);
            data.blogImage = data.blogImage?.map(
                image => process.env.BASE_URL + image
            ) || [];
            return data;
        } catch (error) {
            throw error;
        }
    }

    async getAcknowledge(req) {
        try {
            const acknowledge = await cmsRepository.getAcknowledgement(req)
            return acknowledge
        } catch (error) {
            throw error
        }
    }
}

export default new cmsService();