import express from "express";
import {
  addAuction,
  getAllAuction,
  auctionDetails,
  updateAuction,
  updateAuctionStatus,
  deleteAuction
} from "./auction.controller.js";
import adminAuthenticate from "../../../middleware/admin.authentication.js";

const adminAuctionRouter = express.Router();

adminAuctionRouter.post("/add-auction",adminAuthenticate, addAuction);
adminAuctionRouter.get("/get-all-auction",adminAuthenticate, getAllAuction);
adminAuctionRouter.get("/auction-details",adminAuthenticate,auctionDetails);
adminAuctionRouter.put("/update-auction",adminAuthenticate,updateAuction);
adminAuctionRouter.put('/update-auction-status',adminAuthenticate,updateAuctionStatus)
adminAuctionRouter.delete("/delete-auction",adminAuthenticate,deleteAuction);

export default adminAuctionRouter;
