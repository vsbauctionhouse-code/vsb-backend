import { categoryList, addUserSelling, getSubCategory, privateSelling } from "./sellwithUs.controller.js";
import userAuthenticate from "../../../middleware/user.authentication.js";
import express from "express";
const userSellingRouter = express.Router();

userSellingRouter.get("/category", categoryList);
userSellingRouter.post("/add-user-product", userAuthenticate, addUserSelling);
userSellingRouter.get("/sub-category", getSubCategory);
userSellingRouter.post("/private-selling", userAuthenticate, privateSelling)

export default userSellingRouter;