import express from 'express';
const profileRouter = express.Router();
import userAuthenticate from '../../../middleware/user.authentication.js';
import { profileDetails ,updateProfile , dashboard  } from './profile.controller.js';

profileRouter.get('/profile-details',userAuthenticate,profileDetails);
profileRouter.patch('/update-profile',userAuthenticate,updateProfile);
profileRouter.get('/dashboard', userAuthenticate, dashboard);

export default profileRouter;