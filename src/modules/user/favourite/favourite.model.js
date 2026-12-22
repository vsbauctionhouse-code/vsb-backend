import mongoose, { mongo } from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const favouriteSchema = mongoose.Schema({
    productId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:MODEL_NAMES.PRODUCT
    },
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:MODEL_NAMES.USER_REGISTER
    },
    isActive:{
        type:Boolean,
        default:true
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
        ref: MODEL_NAMES.USER_REGISTER
    },
    modifiedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:MODEL_NAMES.USER_REGISTER
    }
})

export default mongoose.model(MODEL_NAMES.USER_FAVOURITE,favouriteSchema);