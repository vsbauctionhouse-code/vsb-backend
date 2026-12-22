
import { getAllRestorations,singleRestoration} from "./restoration.controller.js";
import adminAuthenticate from "../../../middleware/admin.authentication.js";
import express from "express";
const adminRestorationRouter = express.Router();

adminRestorationRouter.get("/user-restorations",adminAuthenticate,getAllRestorations);
adminRestorationRouter.get("/user-restorations/:id",adminAuthenticate,singleRestoration);


export default adminRestorationRouter;