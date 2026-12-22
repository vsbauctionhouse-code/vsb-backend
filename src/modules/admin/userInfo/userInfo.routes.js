import { userList ,userDetails, userStatus , paymentHistory } from "./userInfo.controller.js";
import adminAuthenticate from "../../../middleware/admin.authentication.js";
import express from "express";
const userInfoRouter = express.Router();

userInfoRouter.get("/user-list",adminAuthenticate,userList);
userInfoRouter.get("/user-details",adminAuthenticate,userDetails);
userInfoRouter.put("/user-status",adminAuthenticate,userStatus);
userInfoRouter.get("/payment-history", adminAuthenticate, paymentHistory );


export default userInfoRouter;