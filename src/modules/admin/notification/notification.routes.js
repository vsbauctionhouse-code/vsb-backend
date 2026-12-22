import adminAuthenticate from "../../../middleware/admin.authentication.js";
import { notificationList } from "./notification.controller.js";
import express from "express";
const router = express.Router();

router.get('/notification',adminAuthenticate,notificationList);

export default router;
