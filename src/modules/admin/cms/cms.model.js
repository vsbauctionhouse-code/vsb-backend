import mongoose, { Mongoose } from "mongoose";
import { DB_STATUS } from "../../../utils/constant.js";
import MODEL_NAMES from "../../../utils/modelNames.js";


const aboutUsSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: {
    type: String,
    required: true,
  },
  addedDate: { type: Date, default: new Date() },
  modifiedDate: { type: Date, default: new Date() },
  addedBy: {
    type: mongoose.Types.ObjectId,
    ref: MODEL_NAMES.ADMIN_PROFILE,
    required: false,
  },
  modifiedBy: {
    type: mongoose.Types.ObjectId,
    ref: MODEL_NAMES.ADMIN_PROFILE,
    required: false,
  },
});

const AboutUs =mongoose.model(MODEL_NAMES.ABOUT_US, aboutUsSchema);

const termsAndConditionsSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: {
    type: String,
    required: true,
  },
  addedDate: { type: Date, default: new Date() },
  modifiedDate: { type: Date, default: new Date() },
  addedBy: {
    type: mongoose.Types.ObjectId,
    ref: MODEL_NAMES.ADMIN_PROFILE,
    required: false,
  },
  modifiedBy: {
    type: mongoose.Types.ObjectId,
    ref: MODEL_NAMES.ADMIN_PROFILE,
    required: false,
  },
});

const TermsAndConditions =
  mongoose.models[MODEL_NAMES.TERMS_AND_CONDTIONS] ||
  mongoose.model(MODEL_NAMES.TERMS_AND_CONDTIONS, termsAndConditionsSchema);

const faqItemSchema = new mongoose.Schema({
  question: {
    type: String,
  },
  answer: {
    type: String,
  },
  type:{type:String,enum:["general","restoration"]},
  status: {
    type: String,
    enum: [DB_STATUS.active, DB_STATUS.inactive],
    default: DB_STATUS.active,
  },
});

const Faq =
  mongoose.models[MODEL_NAMES.FAQ] ||
  mongoose.model(MODEL_NAMES.FAQ, faqItemSchema);
//

const privacySchema = mongoose.Schema({
    description:{
      type:String,
      required:true
    },
    addedDate:{
      type:Date,
      default:Date.now
    },
    modifiedDate:{
      type:Date,
      default:Date.now
    },
    addedBy:{
      type:mongoose.Schema.Types.ObjectId,
      ref:MODEL_NAMES.ADMIN_PROFILE
    },
    modifiedBy:{
      type:mongoose.Schema.Types.ObjectId,
      ref:MODEL_NAMES.ADMIN_PROFILE
    }
})

const PrivacyAndPolicy = mongoose.model(MODEL_NAMES.PRIVACY_POLICY,privacySchema);

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: {  type: String, required: true },
  blogImage: { type: [String], required: true },
  addedDate: { type: Date, default: new Date() },
  modifiedDate: { type: Date, default: new Date() },
  addedBy: {
    type: mongoose.Types.ObjectId,
    ref: MODEL_NAMES.ADMIN_PROFILE,
  },
  modifiedBy: {
    type: mongoose.Types.ObjectId,
    ref: MODEL_NAMES.ADMIN_PROFILE,
  },
  isActive : {
    type: Boolean,
    default: true
  }
});

const Blog = mongoose.model(MODEL_NAMES.BLOG, blogSchema);

export default { AboutUs, TermsAndConditions, Faq ,PrivacyAndPolicy ,Blog};
