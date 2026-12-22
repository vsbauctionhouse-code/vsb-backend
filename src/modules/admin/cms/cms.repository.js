import mongoose from "mongoose";
import CmsModels from "./cms.model.js";
import { DEFAULT_PAGINATION } from "../../../utils/constant.js";

const { AboutUs, TermsAndConditions, Faq, PrivacyAndPolicy, Blog } = CmsModels;

import httpContext from "express-http-context";

class CmsRepository {
  async addAboutUs(data) {
    try {
      const loginDetails = httpContext.get("loginDetails");
      const addAboutUs = await AboutUs.create({
        title: data.title,
        description: data.description,
        addedBy: new mongoose.Types.ObjectId(loginDetails._id),
        modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
      });
      return addAboutUs;
    } catch (error) {
      throw error;
    }
  }

  async editAboutUs(data) {
    try {
      const filter = {
        _id: new mongoose.Types.ObjectId(data.id),
      };
      const updateData = {
        title: data.title,
        description: data.description,
      };

      const editAboutUs = await AboutUs.findByIdAndUpdate(filter, updateData);
      return editAboutUs;
    } catch (error) {
      throw error;
    }
  }

  async isAboutExist() {
    try {
      const isExist = await AboutUs.find().lean();
      console.log(isExist.length);
      return isExist.lenth > 0 ? true : false;
    } catch (error) {
      throw error;
    }
  }

  async getAboutUs() {
    try {
      const getAbout = await AboutUs.findOne().lean();
      return getAbout || null;
    } catch (error) {
      throw error;
    }
  }

  async getAboutUsViaId(id) {
    try {
      const getdetail = await AboutUs.findById(id);
      return {
        AboutUs: getdetail,
      };
    } catch (error) {
      throw error;
    }
  }

  async deleteAboutUs(id) {
    try {
      const deleteAboutUs = await AboutUs.findByIdAndDelete(id);
      return deleteAboutUs;
    } catch (error) {
      throw error;
    }
  }

  async addTermsAndConditions(data) {
    try {
      const addTermsAndConditions = await TermsAndConditions.create({
        title: data.title,
        description: data.description,
      });
      return addTermsAndConditions;
    } catch (error) {
      throw error;
    }
  }

  async editTermsAndConditions(data) {
    try {
      const filter = {
        _id: new mongoose.Types.ObjectId(data.id),
      };
      const updateData = {
        title: data.title,
        description: data.description,
      };
      const editTermsAndConditions = await TermsAndConditions.findByIdAndUpdate(
        filter,
        updateData,
      );
      return editTermsAndConditions;
    } catch (error) {
      throw error;
    }
  }

  async getTermsAndConditions() {
    try {
      const getTermsAndConditions = await TermsAndConditions.findOne().lean();
      return getTermsAndConditions || null;
    } catch (error) {
      throw error;
    }
  }

  async getTermsAndConditionsViaId(id) {
    try {
      const getDetails = await TermsAndConditions.findById(id);
      console.log(getDetails);
      return {
        tcs: getDetails,
      };
    } catch (error) {
      throw error;
    }
  }

  async deleteTermsAndConditions(id) {
    try {
      const deleteTermsAndConditions =
        await TermsAndConditions.findByIdAndDelete(id);
      return deleteTermsAndConditions;
    } catch (error) {
      throw error;
    }
  }

  async addFaq(data) {
    try {
      const addFaq = await Faq.create({
        question: data.question,
        answer: data.answer,
        type: data.type,
      });
      return addFaq;
    } catch (error) {
      throw error;
    }
  }

  async editFaq(data) {
    try {
      const id = data.id;
      const editFaq = await Faq.findByIdAndUpdate(id, {
        question: data.question,
        answer: data.answer,
        status: data.status,
        type: data.type,
      });
      return editFaq;
    } catch (error) {
      throw error;
    }
  }

  async deleteFaq(id) {
    try {
      const deleteFaq = await Faq.findByIdAndDelete(id);
      return true;
    } catch (error) {
      throw error;
    }
  }

  async getFaq(req) {
    try {
      const filter = {
        status: "ACTIVE",
      };

      if (req.type) {
        filter.type = req.type;
      }
      const getFaq = await Faq.find(filter)
        .lean()
        .select("question answer type")
        .sort({ _id: -1 });
      return getFaq;
    } catch (error) {
      throw error;
    }
  }

  async addPrivacyAndPolicy(req) {
    try {
      const loginDetails = httpContext.get("loginDetails");
      const addData = {
        ...req,
        addedBy: new mongoose.Types.ObjectId(loginDetails._id),
        modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
      };
      await PrivacyAndPolicy.create(addData);
      return true;
    } catch (error) {
      throw error;
    }
  }

  async getPrivacyAndPolicy() {
    try {
      const data = await PrivacyAndPolicy.findOne().lean();
      return data;
    } catch (error) {
      throw error;
    }
  }

  async updatePrivacy(req) {
    try {
      const loginDetails = httpContext.get("loginDetails");
      const updateData = {
        ...req,
        modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
      };
      const updateQuery = await PrivacyAndPolicy.updateOne(
        {},
        { $set: updateData },
      );
      return true;
    } catch (error) {
      throw error;
    }
  }

  async addBlog(req) {
    try {
      const loginDetails = httpContext.get("loginDetails");
      const addData = {
        ...req,
        addedBy: new mongoose.Types.ObjectId(loginDetails._id),
      };
      await Blog.create(addData);
      return true;
    } catch (error) {
      throw error;
    }
  }

  async updateBlog(req) {
    try {
      const loginDetails = httpContext.get("loginDetails");
      const updateData = {
        ...req,
        modifiedBy: new mongoose.Types.ObjectId(loginDetails._id),
      };

      // const updateQuery = await Blog.updateOne(
      //   { _id: new mongoose.Types.ObjectId(req.blogId) },
      //   { $set: updateData },
      // );
      return true;
    } catch (error) {
      throw error;
    }
  }

  async getBlogList(req) {
    try {

      const currentPage = req?.currentPage || DEFAULT_PAGINATION.CURRENT_PAGE;
      const pageSize = req?.pageSize || DEFAULT_PAGINATION.PAGE_SIZE;

      const LIMIT = pageSize;
      const SKIP = (currentPage - 1) * pageSize;
      const filter = {
        isActive: true,
      };
      const result = await Blog.find(filter).select("title  blogImage category addedDate ")
        .sort({ _id: -1 }).skip(SKIP).limit(LIMIT)
        .lean();
      const totalPage = Math.ceil(await Blog.countDocuments(filter) / pageSize);
      return {
        data: result,
        totalPage
      };
    } catch (error) {
      throw error;
    }
  }

  async getBlogById(req) {
    try {
      const data = await Blog.findById(req.blogId).populate('addedBy', 'fullName').lean();
      return data;
    } catch (error) {
      throw error;
    }
  }

 
}



export const cmsRepository = new CmsRepository();
