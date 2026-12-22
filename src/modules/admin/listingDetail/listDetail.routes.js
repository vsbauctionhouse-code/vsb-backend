import { addListingDetails, getListingDetails, updateListingDetails } from "./listingDetail.controller.js";
import adminAuthenticate from "../../../middleware/admin.authentication.js";
import express from "express";
const listDetailRouter = express.Router();

listDetailRouter.post("/add-list-detail",adminAuthenticate,addListingDetails);
listDetailRouter.get("/list-detail",adminAuthenticate,getListingDetails);
listDetailRouter.put("/update-list-detail",adminAuthenticate,updateListingDetails);


export default listDetailRouter;