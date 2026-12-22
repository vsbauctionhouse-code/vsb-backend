import mongoose, { Model } from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js"

const generalSettingSchema = mongoose.Schema({
    depositAmount:{
        type:Number,
        required:true
    },
    tax:{
        type:Number,
    },
    addedDate:{
        type:Date,
        default: Date.now
    },
    modifiedDate:{
        type:Date,
        default:Date.now
    },
    addedBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref:MODEL_NAMES.ADMIN_PROFILE
    },
    modifiedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:MODEL_NAMES.ADMIN_PROFILE
    }
})

export default mongoose.model(MODEL_NAMES.GENERAL_SETTING,generalSettingSchema);