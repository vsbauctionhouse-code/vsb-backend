import { addProduct, getAllPoducts, updateProductStatus, updateProductDetails, productDetails, productList, deleteProduct } from "./product.controller.js";
import adminAuthenticate from '../../../middleware/admin.authentication.js';
import express from 'express';
const productRouter = express.Router();

productRouter.post('/add-product', adminAuthenticate, addProduct);
productRouter.get('/all-products', adminAuthenticate, getAllPoducts);
productRouter.put('/update-product-status', adminAuthenticate, updateProductStatus);
productRouter.put('/update-product-Details', adminAuthenticate, updateProductDetails);
productRouter.get('/product-details', adminAuthenticate, productDetails);
productRouter.get("/product-list", adminAuthenticate, productList);
productRouter.delete("/delete-product",adminAuthenticate,deleteProduct);

export default productRouter;