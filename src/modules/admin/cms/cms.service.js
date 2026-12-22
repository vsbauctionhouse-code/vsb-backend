import { cmsRepository } from "./cms.repository.js";

class CmsService {
  async addAboutUs(data) {
    try {
      const isExist = await cmsRepository.isAboutExist();
      console.log(isExist)
      if (isExist) {
        return "already exist";
      }
      const addAboutUs = await cmsRepository.addAboutUs(data);

      return addAboutUs;
    } catch (error) {
      throw error;
    }
  }
  async editAboutUs(data) {
    try {
      const editAboutUs = await cmsRepository.editAboutUs(data);
      return editAboutUs;
    } catch (error) {
      throw error;
    }
  }

  async getAboutUs() {
    try {
      const getAboutUs = await cmsRepository.getAboutUs();
      return getAboutUs;
    } catch (error) {
      throw error;
    }
  }

  async getAboutUsViaId(id) {
    try {
      const getAbout = await cmsRepository.getAboutUsViaId(id);
      return getAbout;
    } catch (error) {
      throw error;
    }
  }

  async deleteAboutUs(id) {
    try {
      const deleteAboutUs = await cmsRepository.deleteAboutUs(id);
      return deleteAboutUs;
    } catch (error) {
      throw error;
    }
  }

  async addTermsAndConditions(data) {
    try {
      const addTermsAndConditions =
        await cmsRepository.addTermsAndConditions(data);
      return addTermsAndConditions;
    } catch (error) {
      throw error;
    }
  }

  async editTermsAndConditions(data) {
    try {
      const editTermsAndConditions = await cmsRepository.editTermsAndConditions(
        data
      );
      return editTermsAndConditions;
    } catch (error) {
      throw error;
    }
  }

  async getTermsAndConditions() {
    try {
      const getTermsAndConditions = await cmsRepository.getTermsAndConditions();
      return getTermsAndConditions;
    } catch (error) {
      throw error;
    }
  }

  async getTermsAndConditionsViaId(id) {
    try {
      const getViaId = await cmsRepository.getTermsAndConditionsViaId(id);
      return getViaId;
    } catch (error) {
      throw error;
    }
  }

  async deleteTermsAndConditions(id) {
    try {
      const deleteTermsAndConditions =
        await cmsRepository.deleteTermsAndConditions(id);
      return deleteTermsAndConditions;
    } catch (error) {
      throw error;
    }
  }

  async addFaq(data) {
    try {
      const addFaq = await cmsRepository.addFaq(data);
      return addFaq;
    } catch (error) {
      throw error;
    }
  }

  async editFaq(data) {
    try {
      const editFaq = await cmsRepository.editFaq(data);
      return editFaq;
    } catch (error) {
      throw error;
    }
  }

  async deleteFaq(id) {
    try {
      const deleteFaq = await cmsRepository.deleteFaq(id);
      return deleteFaq;
    } catch (error) {
      throw error;
    }
  }

  async getFaq(req) {
    try {
      const getFaq = await cmsRepository.getFaq(req);
      return getFaq;
    } catch (error) {
      throw error;
    }
  }

  async addPrivacyAndPolicy(req) {
    try {
      await cmsRepository.addPrivacyAndPolicy(req);
      return true;
    } catch (error) {
      throw error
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

  async updatePrivacy(req) {
    try {
      const update = await cmsRepository.updatePrivacy(req);
      return true;
    } catch (error) {
      throw error;
    }
  }

  async addBlog(req) {
    try {
      await cmsRepository.addBlog(req);
      return true;
    } catch (error) {
      throw error;
    }
  }

  async updateBlog(req) {
    try {
      await cmsRepository.updateBlog(req);
      return true;
    } catch (error) {
      throw error;
    }
  }

  async getBlogList(req) {
    try {
      const data = await cmsRepository.getBlogList(req);
      console.log("data", data)
      data.data = data.data.map(data => ({
        ...data,
        blogImage: data.blogImage?.[0]
          ? process.env.BASE_URL + data.blogImage[0]
          : ""
      }));

      return data;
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

 
}

export const cmsService = new CmsService();
