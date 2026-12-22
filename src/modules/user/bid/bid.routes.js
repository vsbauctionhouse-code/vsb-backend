import userAuthenticate from "../../../middleware/user.authentication.js";
import optionalUserAuthenticate from "../../../middleware/user.optionalAuth.js";
import { getDepositAmount ,createOrderDeposit ,bidHistory,verifyPayment, placeBid ,currentBid , userBids , userBidsWeb, getAuctionIds, allBids} from "./bid.controller.js";
import express from "express";
const bidRouter = express.Router();
const depositWebhook = express.Router();

bidRouter.get("/deposit-details",getDepositAmount);
bidRouter.post("/create-order-deposit",userAuthenticate,createOrderDeposit);
bidRouter.post("/place-bid",userAuthenticate,placeBid);
bidRouter.get("/current-bid",optionalUserAuthenticate,currentBid);
bidRouter.get("/user-bids",userAuthenticate,userBids);
bidRouter.get("/user-bids-web" , userAuthenticate , userBidsWeb)
bidRouter.get("/auctionIds",userAuthenticate,getAuctionIds);
bidRouter.get("/history",userAuthenticate,bidHistory);
bidRouter.get("/all-bids",userAuthenticate,allBids);

depositWebhook.post("/verify-payment-deposit",express.raw({ type: "application/json" }),verifyPayment);
export {depositWebhook};
export default bidRouter;