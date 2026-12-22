import express from 'express';
const userAuthRouter = express.Router();

import { signup ,verifyOtp ,login} from './auth.controller.js';
import userAuthenticate from '../../../middleware/user.authentication.js';
userAuthRouter.post('/signup',signup);
userAuthRouter.post('/verify-otp',verifyOtp);
userAuthRouter.post('/login',login);

export default userAuthRouter;