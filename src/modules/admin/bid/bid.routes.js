import adminAuthenticate from "../../../middleware/admin.authentication.js";
import { allBidsOnProductByAuction, stopBidOnProductInAuction, winners } from "./bid.controller.js";
import express from "express";
const adminBidRouter = express.Router();

adminBidRouter.get("/bids",adminAuthenticate,allBidsOnProductByAuction);
adminBidRouter.put("/stop-bid",adminAuthenticate,stopBidOnProductInAuction);
adminBidRouter.get("/winners",adminAuthenticate,winners);

export default adminBidRouter;