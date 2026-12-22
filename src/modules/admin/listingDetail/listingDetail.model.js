import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const listingDetailSchema = mongoose.Schema({
    transportCost:{
        type:String
    },
    purchaseInfo:{
        type:String
    },
    contactInfo:{
        type:String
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
        type: mongoose.Schema.Types.ObjectId,
        ref:MODEL_NAMES.ADMIN_PROFILE
    },
    modifiedDate:{
        type:mongoose.Schema.Types.ObjectId,
        ref:MODEL_NAMES.ADMIN_PROFILE
    }
})

export default mongoose.model(MODEL_NAMES.LIST_DETAIL,listingDetailSchema);