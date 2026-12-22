import { auctionList,auctionProducts ,auctionLots,productDetail,lotDetails,auctionProductsWeb, productDetailWeb, webLotDetails , auctionLotsWeb} from "./auction.controller.js";
// import userAuthenticate from '../../../middleware/user.authentication.js';
import optionalUserAuthenticate from "../../../middleware/user.optionalAuth.js";
import express from 'express';
const auctionRouter = express.Router();

auctionRouter.get('/auction-list',optionalUserAuthenticate,auctionList);
auctionRouter.get('/products-by-auction',optionalUserAuthenticate,auctionProducts);
auctionRouter.get('/lots-by-auction',optionalUserAuthenticate,auctionLots);
auctionRouter.get("/product-details",optionalUserAuthenticate,productDetail);
auctionRouter.get("/lot-details",optionalUserAuthenticate,lotDetails);


auctionRouter.get('/web-products-by-auction',optionalUserAuthenticate,auctionProductsWeb);
auctionRouter.get('/web-lots-by-auction',optionalUserAuthenticate,auctionLotsWeb);
auctionRouter.get("/web-product-details",optionalUserAuthenticate,productDetailWeb);
auctionRouter.get("/web-lot-details", optionalUserAuthenticate, webLotDetails);

export default auctionRouter;