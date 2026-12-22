import userAuthenticate from "../../../middleware/user.authentication.js";
import { getFaq ,getAboutUs , getTerms , getPrivacyAndPolicy, getListingDetails, getBlogList, getBlogById , getAcknowledge} from "./cms.controller.js";
import express from "express";
const userCmsRouter = express.Router();
userCmsRouter.get("/faq",getFaq);
userCmsRouter.get("/about-us",getAboutUs);
userCmsRouter.get("/terms-and-condition",getTerms);
userCmsRouter.get("/privacy-and-policy",getPrivacyAndPolicy);
userCmsRouter.get("/list-detail",getListingDetails);
userCmsRouter.get("/blog-list",getBlogList);
userCmsRouter.get("/blog-detail",getBlogById);
userCmsRouter.get("/get-acknowledge", getAcknowledge)

export default userCmsRouter;