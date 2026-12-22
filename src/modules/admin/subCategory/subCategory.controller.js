import subCategoryService from "./subCategory.service.js";
import baseError from "../../../error/base.error.js";
import validator from "./subCategory.validator.js";
import response from "../../../utils/response.js";
import { saveFile } from "../../../utils/fileHandler.js";


export async function addSubCategory(req, resp) {
  try {
    if (!req.files || !req.files.subCategoryLogo) {
      return resp
        .status(400)
        .json(response(400, "sub category image is required"));
    }

    const { value, error } = validator.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return resp
        .status(400)
        .json(response(400, "invalid data format", error.details));
    }

    const isExist = await subCategoryService.isExist(value);
    if(isExist){
      resp.status(400).json(response(400,"subCategory already exist"));
    }

    // save image in public/uploads/sub-category
    const subCategoryLogo = await saveFile(
      req.files.subCategoryLogo,
      "sub-category",
    );

    const payload = {
      ...value,
      subCategoryLogo,
    };

    const subCategory = await subCategoryService.addSubCategory(payload);

    return resp
      .status(201)
      .json(response(201, "sub category added successfully", subCategory));
  } catch (error) {
    throw new baseError(500, error.message || "internal server error");
  }
}


export async function updateSubCategory(req, resp) {
  try {
    if (!req.body || !req.body.id) {
      return resp
        .status(400)
        .json(response(400, "sub category id is required"));
    }
    
    let payload = {
      ...req.body
    };

    if (req.files && req.files.subCategoryLogo){
      const subCategoryLogo = await saveFile(req.files.subCategoryLogo,"sub-category");
       payload.subCategoryLogo = subCategoryLogo;
    }
    console.log(payload,"payload")
    const updated = await subCategoryService.updateSubCategory(payload);

    if (!updated) {
      return resp
        .status(400)
        .json(response(400, "failed to update sub category"));
    }

    return resp
      .status(200)
      .json(response(200, "sub category updated successfully"));
  } catch (error) {
    throw new baseError(500, error.message || "internal server error");
  }
}


export async function getAllSubCategory(req, resp) {
  try {
    const subCategories = await subCategoryService.getAllSubCategory(req);

    const BASE_URL = process.env.BASE_URL;

    const formattedSubCategories = subCategories.map((sub) => ({
      ...sub,
      subCategoryLogo: sub.subCategoryLogo
        ? `${BASE_URL}${sub.subCategoryLogo}`
        : null,
    }));

    return resp
      .status(200)
      .json(response(200, "list of sub categories", formattedSubCategories));
  } catch (error) {
    throw new baseError(500, error.message || "internal server error");
  }
}


export async function deleteSubCategory(req, resp) {
  try {
    if (!req.query || !req.query.id) {
      return resp
        .status(400)
        .json(response(400, "sub category id is required"));
    }

    await subCategoryService.deleteSubCategory(req.query);

    return resp
      .status(200)
      .json(response(200, "sub category deleted successfully"));
  } catch (error) {
    throw new baseError(500, error.message || "Internal Server Error");
  }
}


export async function subCategoryByCategoryId(req,resp){
  try {
      if(!req.query.categoryId){
        return resp.status(400).json(response(400,"categoryId is required"));
      }

      const subCategories = await subCategoryService.subCategoryByCategoryId(req.query);

      return resp.status(200).json(response(200,"list of subcategories",subCategories));
  } catch (error) {
    throw new baseError(500,error.message || "")
  }
}