import adminAuthenticate from "../../../middleware/admin.authentication.js";
import { deleteUserSelling, markListed, userSellingList , privateSellingList , deletePrivateSelling , updateRequestStatus } from "./userSelling.controller.js";
import express from "express";

const userProductsRouter = express.Router();

userProductsRouter.get("/user-selling-products",adminAuthenticate,userSellingList);
userProductsRouter.get("/mark-listed",adminAuthenticate,markListed);
userProductsRouter.put("/sell-request-status",adminAuthenticate,updateRequestStatus);
userProductsRouter.delete("/delete-request",adminAuthenticate,deleteUserSelling);
userProductsRouter.get("/private-selling" , adminAuthenticate , privateSellingList)
userProductsRouter.delete('/delete-private-selling' , adminAuthenticate , deletePrivateSelling)


export default userProductsRouter;