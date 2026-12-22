import { addGeneralSetting , getGeneralSetting ,updateGeneralSetting} from "./generalSetting.controller.js";
import adminAuthenticate from "../../../middleware/admin.authentication.js";
import express from "express";
const generalSettingRouter = express.Router();

generalSettingRouter.post("/add-general-setting",adminAuthenticate,addGeneralSetting);
generalSettingRouter.get("/general-setting",adminAuthenticate,getGeneralSetting);
generalSettingRouter.put("/update-general-setting",adminAuthenticate,updateGeneralSetting);

export default generalSettingRouter;