import userAuthenticate from "../../../middleware/user.authentication.js";
import optionalUserAuthenticate from "../../../middleware/user.optionalAuth.js";
import { getBuyNow , addUserPurchase , verifyOrder ,purchaseHistory, updateCart, purchaseHistoryWeb} from "./buyNow.contoller.js";
import express from "express";
const buyNowRouter = express.Router();
const buyNowWebHook = express.Router();

buyNowRouter.get("/buy-now",optionalUserAuthenticate,getBuyNow);
buyNowRouter.post("/purchase-buy-now",userAuthenticate,addUserPurchase);
buyNowRouter.get("/purchase-history",userAuthenticate,purchaseHistory);
buyNowRouter.get("/update-cart",userAuthenticate,updateCart);
buyNowRouter.get("/purchase-history-web", userAuthenticate, purchaseHistoryWeb);

buyNowWebHook.post("/verify-order",express.raw({ type: "application/json" }), verifyOrder);

export {buyNowWebHook};
export default buyNowRouter;