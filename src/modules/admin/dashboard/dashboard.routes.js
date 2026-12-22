import adminAuthenticate from "../../../middleware/admin.authentication.js";
import { auctionRevenue, bidsOnAuction, countData, recentData, recentLiveAuction } from "./dashboard.controller.js";
import express from "express";
const dashboardRouter = express.Router();

dashboardRouter.get("/count-data",adminAuthenticate,countData);
dashboardRouter.get("/recent-data",adminAuthenticate,recentData);
dashboardRouter.get("/live-auction",adminAuthenticate,recentLiveAuction);
dashboardRouter.get("/bids-auction",adminAuthenticate,bidsOnAuction);
dashboardRouter.get("/auction-revenue",adminAuthenticate,auctionRevenue);

export default dashboardRouter;