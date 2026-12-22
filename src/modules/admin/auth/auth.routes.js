import express from "express";
const adminAuthRouter = express.Router();
import adminAuthenticate from '../../../middleware/admin.authentication.js';
import { addAdmin,adminProfile,login } from "./auth.controller.js";

adminAuthRouter.post('/addAdmin',addAdmin);
adminAuthRouter.post('/login',login);
adminAuthRouter.get("/profile",adminAuthenticate,adminProfile)

export default adminAuthRouter;