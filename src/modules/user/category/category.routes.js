// import userAuthenticate from "../../../middleware/user.authentication.js";
import { getCategory ,getSubCategory , getProducts} from "./category.controller.js";
import express from "express";

const buyNowCategoryRouter = express.Router();

buyNowCategoryRouter.get("/master-category",getCategory);
buyNowCategoryRouter.get("/master-subCategory",getSubCategory);
buyNowCategoryRouter.get("/master-products",getProducts);

export default buyNowCategoryRouter;