import mongoose from "mongoose";
import MODEL_NAMES from '../../../utils/modelNames.js';

const userProfileSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER
    },
    profilePhoto: {
        type: String,
    },
    mobile: {
        type: String,
    },
    dob: {
        type: Date,
        max: Date.now()
    },
    addressFor : {
        type : String,
        default : "Billing"
    },
  
    addedDate: {
        type: Date,
        default: Date.now
    },
    modifiedDate: {
        type: Date,
        default: Date.now
    },
    addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER
    },
    modifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER
    }
})

export default mongoose.models[MODEL_NAMES.USER_PROFILE] ||
    mongoose.model(MODEL_NAMES.USER_PROFILE, userProfileSchema);