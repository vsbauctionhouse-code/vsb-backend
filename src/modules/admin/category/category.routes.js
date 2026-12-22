import express from "express";
import adminAuthenticate from "../../../middleware/admin.authentication.js";
import {
  addCategory,
  updateCategory,
  getAllCategory,
  deleteCategory,
} from "./category.controller.js";

const categoryRouter = express.Router();

categoryRouter.post("/add-category", adminAuthenticate, addCategory);

categoryRouter.put("/update-category", adminAuthenticate, updateCategory);

categoryRouter.get("/all-category", adminAuthenticate, getAllCategory);

categoryRouter.delete("/delete-category", adminAuthenticate, deleteCategory);

export default categoryRouter;
