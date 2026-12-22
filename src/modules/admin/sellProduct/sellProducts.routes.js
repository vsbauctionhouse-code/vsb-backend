import adminAuthenticate from "../../../middleware/admin.authentication.js";
import { addSellProduct ,getSellProducts ,updateSellProducts ,deleteSellProducts ,productOrder,orderDetail} from "./sellProduct.controller.js";
import express from "express";
const sellProductRouter = express.Router();

sellProductRouter.post("/add-buyNow",adminAuthenticate,addSellProduct);
sellProductRouter.get("/buyNow",adminAuthenticate,getSellProducts);
sellProductRouter.put("/update-buyNow",adminAuthenticate,updateSellProducts);
sellProductRouter.delete("/delete-buyNow",adminAuthenticate,deleteSellProducts);
sellProductRouter.get("/buyNow-booking",adminAuthenticate,productOrder);
sellProductRouter.get("/booking-details",adminAuthenticate,orderDetail);

export default sellProductRouter;