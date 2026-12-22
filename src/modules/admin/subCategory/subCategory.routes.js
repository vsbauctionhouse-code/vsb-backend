import {
  addSubCategory,
  updateSubCategory,
  getAllSubCategory,
  deleteSubCategory,
  subCategoryByCategoryId,
} from "./subCategory.controller.js";
import adminAuthenticate from "../../../middleware/admin.authentication.js";
import express from "express";
const subCategoryRouter = express.Router();

subCategoryRouter.post("/add-sub-category", adminAuthenticate, addSubCategory);
subCategoryRouter.put("/update-sub-category", adminAuthenticate, updateSubCategory);
subCategoryRouter.get("/all-sub-category", adminAuthenticate, getAllSubCategory);
subCategoryRouter.delete("/delete-sub-category", adminAuthenticate, deleteSubCategory);
subCategoryRouter.get('/subCateogy-by-categoryId',adminAuthenticate,subCategoryByCategoryId)

export default subCategoryRouter;
