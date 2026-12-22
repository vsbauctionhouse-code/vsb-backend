import express from "express";
import {
  addAboutUs,
  editAboutUs,
  getAboutUs,
  addTermsAndConditions,
  editTermsAndConditions,
  getTermsAndConditions,
  getTermsAndConditionsViaId,
  deleteTermsAndConditions,
  addFaq,
  getFaq,
  editFaq,
  deleteFaq,
  addPrivacyAndPolicy,
  getPrivacyAndPolicy,
  updatePrivacy,
  addBlog,
  updateBlog,
  getBlogList,
  getBlogById,
  
} from "./cm.controller.js";

import {
  validateAboutUs,
  validateTermsAndConditions,
} from "./cms.validator.js";
import adminAuthenticate from "../../../middleware/admin.authentication.js";

const cmsRouter = express.Router();
cmsRouter.post("/addAbout", adminAuthenticate, addAboutUs);
cmsRouter.put("/updateAbout", adminAuthenticate, validateAboutUs, editAboutUs);
cmsRouter.get("/getAbout", adminAuthenticate, getAboutUs);
// cmsRouter.delete("/deleteAbout", adminAuthenticate, deleteAboutUs);
// cmsRouter.get("/getAboutViaId",adminAuthenticate, getAboutUsViaId);

cmsRouter.post("/addTerms", adminAuthenticate, validateTermsAndConditions, addTermsAndConditions);
cmsRouter.put("/updateTerms", adminAuthenticate, validateTermsAndConditions, editTermsAndConditions);
cmsRouter.get("/getTerms", adminAuthenticate, getTermsAndConditions);
// cmsRouter.delete("/deleteTerms", adminAuthenticate,deleteTermsAndConditions);
// cmsRouter.get("/getTermsViaId", adminAuthenticate, getTermsAndConditionsViaId);

cmsRouter.post("/addFaq", adminAuthenticate, addFaq);
//cmsRouter.post("/addFaqItem", addFaqItem);
cmsRouter.get("/getFaq", adminAuthenticate, getFaq);
cmsRouter.put("/editFaq", adminAuthenticate, editFaq);
cmsRouter.delete("/deleteFaq", adminAuthenticate, deleteFaq);

cmsRouter.post("/privacy-and-policy", adminAuthenticate, addPrivacyAndPolicy);
cmsRouter.get("/privacy-and-policy", adminAuthenticate, getPrivacyAndPolicy);
cmsRouter.put("/privacy-and-policy", adminAuthenticate, updatePrivacy);

cmsRouter.post("/add-blog", adminAuthenticate, addBlog)
cmsRouter.put("/update-blog", adminAuthenticate, updateBlog)
cmsRouter.get("/get-blog", adminAuthenticate, getBlogList)
cmsRouter.get("/get-blog-by-id", adminAuthenticate, getBlogById)



export default cmsRouter;
