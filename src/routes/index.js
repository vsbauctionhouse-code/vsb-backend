import express from "express";

//admin Routes
import adminAuthRouter from "../modules/admin/auth/auth.routes.js";
import categoryRouter from "../modules/admin/category/category.routes.js";
import subCategoryRouter from "../modules/admin/subCategory/subCategory.routes.js";
import sellerRouter from "../modules/admin/seller/seller.routes.js";
import productRouter from "../modules/admin/products/product.routes.js";
import lotRouter from "../modules/admin/lot/lot.routes.js";
import adminAuctionRouter from "../modules/admin/auction/auction.routes.js";
import sellProductRouter from "../modules/admin/sellProduct/sellProducts.routes.js";
import generalSettingRouter from "../modules/admin/generalSetting/generalSetting.routes.js";
import userInfoRouter from "../modules/admin/userInfo/userInfo.routes.js";
import cmsRouter from "../modules/admin/cms/cms.routes.js";
import userProductsRouter from "../modules/admin/userSelling/userSelling.routes.js";
import adminBidRouter from "../modules/admin/bid/bid.routes.js";
import dashboardRouter from "../modules/admin/dashboard/dashboard.routes.js";
import listDetailRouter from "../modules/admin/listingDetail/listDetail.routes.js";
import adminNotificationRouter from "../modules/admin/notification/notification.routes.js";
import adminRestorationRouter from "../modules/admin/restoration/restoration.routes.js";
import adminConsultationRouter from "../modules/admin/consultation/consultation.routes.js";

// user routes
import userAuthRouter from "../modules/user/auth/auth.routes.js";
import profileRouter from "../modules/user/profile/profile.routes.js";
import addressRouter from "../modules/user/addressBook/address.routes.js";
import auctionRouter from "../modules/user/Auction/auction.routes.js";
import bidRouter from "../modules/user/bid/bid.routes.js";
import buyNowRouter from "../modules/user/buyNow/buyNow.routes.js";
import userCmsRouter from "../modules/user/cms/cms.routes.js";
import userSellingRouter from "../modules/user/sellwithUs/sellwithUs.routes.js";
import favouriteRouter from "../modules/user/favourite/favourite.routes.js";
import buyNowCategoryRouter from "../modules/user/category/category.routes.js";
import followRouter from "../modules/user/follow/follow.routes.js";
import filterRouter from "../modules/user/filter/filter.routes.js";
import notificationRouter from "../modules/user/notification/notification.routes.js";
import userProductRouter from "../modules/user/allProduct/product.routes.js";

import userRestorationRouter from "../modules/user/restoration/restoration.routes.js";
import userConsultationRouter from "../modules/user/consultation/consultation.routes.js";

const adminRouter = express.Router();
const userRouter = express.Router();

// Admin modules
adminRouter.use(adminAuthRouter);
adminRouter.use(categoryRouter);
adminRouter.use(subCategoryRouter);
adminRouter.use(sellerRouter);
adminRouter.use(productRouter);
adminRouter.use(lotRouter);
adminRouter.use(adminAuctionRouter);
adminRouter.use(cmsRouter);
adminRouter.use(sellProductRouter);
adminRouter.use(generalSettingRouter);
adminRouter.use(userInfoRouter);
adminRouter.use(userProductsRouter);
adminRouter.use(adminBidRouter);
adminRouter.use(dashboardRouter);
adminRouter.use(listDetailRouter);
adminRouter.use(adminNotificationRouter);
adminRouter.use(adminRestorationRouter);
adminRouter.use(adminConsultationRouter);

//user modules
userRouter.use(userAuthRouter);
userRouter.use(profileRouter);
userRouter.use(addressRouter);
userRouter.use(auctionRouter);
userRouter.use(bidRouter);
userRouter.use(buyNowRouter);
userRouter.use(userCmsRouter);
userRouter.use(userSellingRouter);
userRouter.use(favouriteRouter);
userRouter.use(buyNowCategoryRouter);
userRouter.use(followRouter);
userRouter.use(filterRouter);
userRouter.use(notificationRouter);
userRouter.use(userProductRouter);

userRouter.use(userRestorationRouter);
userRouter.use(userConsultationRouter);

export {adminRouter,userRouter};
