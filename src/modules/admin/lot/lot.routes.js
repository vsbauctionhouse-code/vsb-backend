import adminAuthenticate from '../../../middleware/admin.authentication.js';
import { addLot, getLots, updateLotStatus ,lotDetails,lotList,updateLot, deleteLot} from './lot.controller.js';

import express from 'express';
const lotRouter = express.Router();

lotRouter.post('/add-lot', adminAuthenticate, addLot);
lotRouter.get('/all-lots', adminAuthenticate, getLots);
lotRouter.put('/update-lot-status', adminAuthenticate, updateLotStatus);
lotRouter.get('/lot-details',adminAuthenticate,lotDetails);
lotRouter.get('/lot-list',adminAuthenticate,lotList);
lotRouter.put('/update-lot',adminAuthenticate,updateLot);
lotRouter.delete('/delete-lot',adminAuthenticate,deleteLot);

export default lotRouter;