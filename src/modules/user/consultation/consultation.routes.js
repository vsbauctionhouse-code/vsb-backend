
import {addConsultation,editConsultation} from "./consultation.controller.js";
import userAuthenticate from '../../../middleware/user.authentication.js';

import express from 'express';
const userConsultationRouter = express.Router();

userConsultationRouter.post('/add-consultation',userAuthenticate,addConsultation);
userConsultationRouter.put('/edit-consultation',userAuthenticate,editConsultation);

export default userConsultationRouter;
