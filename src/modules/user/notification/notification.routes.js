import { getUserNotifications } from "./notification.controller.js";
import express from "express";
import userAthenticate from "../../../middleware/user.authentication.js";
const notificationRouter = express.Router();

notificationRouter.get("/notification",userAthenticate,getUserNotifications);

export default notificationRouter;
