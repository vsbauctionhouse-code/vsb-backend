import { followAuction, followProductOrLot, getFollows, getFollowsWeb } from "./follow.controller.js";
import userAuthenticate from "../../../middleware/user.authentication.js";
import express from "express";
const followRouter = express.Router();

followRouter.post("/follow", userAuthenticate, followProductOrLot);
followRouter.get("/follow-list", userAuthenticate, getFollows);
followRouter.get("/follow-list-web", userAuthenticate, getFollowsWeb)
followRouter.post("/follow-auction", userAuthenticate, followAuction);

export default followRouter;