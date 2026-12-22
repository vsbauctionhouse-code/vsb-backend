import { addAddress , deleteAddress, editAddress, getAddress } from "./address.controller.js";
import userAuthenticate from '../../../middleware/user.authentication.js';

import express from 'express';
const addressRouter = express.Router();

addressRouter.post('/add-address',userAuthenticate,addAddress);
addressRouter.get('/user-address',userAuthenticate,getAddress);
addressRouter.put('/edit-address',userAuthenticate,editAddress);
addressRouter.delete("/delete-address",userAuthenticate,deleteAddress);


export default addressRouter;