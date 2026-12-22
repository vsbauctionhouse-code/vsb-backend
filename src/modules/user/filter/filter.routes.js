import { filterAuctionProducts, filterCategoryOrSubCategoryProduct, filterProducts } from "./filter.controller.js";
import express from "express";
const filterRouter = express.Router();

filterRouter.get("/filter",filterProducts);
filterRouter.get("/auction-filter",filterAuctionProducts);
filterRouter.post("/product-filter",filterCategoryOrSubCategoryProduct);

export default filterRouter;