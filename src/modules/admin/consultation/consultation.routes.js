
import { getAllConsultations,singleConsultation} from "./consultation.controller.js";
import adminAuthenticate from "../../../middleware/admin.authentication.js";
import express from "express";
const adminConsultationRouter = express.Router();

adminConsultationRouter.get("/user-consultations",adminAuthenticate,getAllConsultations);
adminConsultationRouter.get("/user-consultations/:id",adminAuthenticate,singleConsultation);

export default adminConsultationRouter;