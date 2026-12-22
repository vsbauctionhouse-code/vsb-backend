
import {addRestoration,editRestoration} from "./restoration.controller.js";
import userAuthenticate from '../../../middleware/user.authentication.js';

import express from 'express';
const userRestorationRouter = express.Router();

userRestorationRouter.post('/add-restoration',userAuthenticate,addRestoration);
userRestorationRouter.put('/edit-restoration',userAuthenticate,editRestoration);

export default userRestorationRouter;


