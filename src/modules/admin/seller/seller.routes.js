import express from 'express';
import adminAuthenticate from '../../../middleware/admin.authentication.js'
import { addSeller, getAllSeller , updateSellerStatus ,updateSeller, deleteSeller} from './seller.controller.js';
const sellerRouter = express.Router();

sellerRouter.post('/add-seller',adminAuthenticate,addSeller);
sellerRouter.get('/all-seller',adminAuthenticate,getAllSeller);
sellerRouter.put('/update-seller-status',adminAuthenticate,updateSellerStatus);
sellerRouter.put('/update-seller',adminAuthenticate,updateSeller);
sellerRouter.delete("/delete-seller",adminAuthenticate,deleteSeller);

export default sellerRouter;
 