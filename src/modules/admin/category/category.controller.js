import categoryService from "./category.service.js";
import baseError from "../../../error/base.error.js";
import validator from "./category.validator.js";
import response from "../../../utils/response.js";
import { saveFile } from "../../../utils/fileHandler.js";


export async function addCategory(req, resp) {
  try {

    // express-fileupload check
    if (!req.files || !req.files.categoryLogo) {
      return resp.status(400).json(response(400, "category image is required"));
    }

    const { value, error } = validator.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    const isExist = await categoryService.isExist(value);  //check category name exist before
    console.log(isExist)
    if (isExist) {
      return resp.status(400).json(response(400, "category already exist"));
    }

    if (error) {
      return resp
        .status(400)
        .json(response(400, "invalid data format", error.details));
    }

    // save file inside public/uploads/category
    const categoryLogo = await saveFile(req.files.categoryLogo, "category");

    const payload = {
      ...value,
      categoryLogo,
    };

    const category = await categoryService.addCategory(payload);

    return resp
      .status(201)
      .json(response(201, "category added successfully", category));
  } catch (error) {
    throw new baseError(500, error.message || "internal server error");
  }
}


export async function updateCategory(req, resp) {
  try {
    if (!req.body || !req.body.id) {
      return resp.status(400).json(response(400, "category id is required"));
    }

    let payload = {
      ...req.body
    };

    if (req.files && req.files.categoryLogo) {
      const categoryLogo = await saveFile(req.files.categoryLogo, "category");
      payload.categoryLogo = categoryLogo;
    }

    const updateCategory = await categoryService.updateCategory(payload);

    if (!updateCategory) {
      return resp.status(400).json(response(400, "failed to update category"));
    }

    return resp
      .status(200)
      .json(response(200, "category updated successfully"));
  } catch (error) {
    throw new baseError(500, error.message || "internal server error");
  }
}


export async function getAllCategory(req, resp) {
  try {
    const categories = await categoryService.getAllCategory(req.query);

    const BASE_URL = process.env.BASE_URL;

    const formattedCategories = categories.map((cat) => ({
      ...cat,
      categoryLogo: cat.categoryLogo ? `${BASE_URL}${cat.categoryLogo}` : null,
    }));

    return resp
      .status(200)
      .json(response(200, "list of categories", formattedCategories));
  } catch (error) {
    throw new baseError(500, error.message || "internal server error");
  }
}


export async function deleteCategory(req, resp) {
  try {
    if (!req.query || !req.query.id) {
      return resp.status(400).json(response(400, "category id is required"));
    }

    await categoryService.deleteCategory(req.query);

    return resp
      .status(200)
      .json(response(200, "category deleted successfully"));
  } catch (error) {
    throw new baseError(500, error.message || "internal server error");
  }
}
