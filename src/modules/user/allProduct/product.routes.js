import { productList } from "./product.controller.js";
import express from "express";
const  userProductRouter = express.Router();

userProductRouter.get("/product-list",productList);

export default userProductRouter;