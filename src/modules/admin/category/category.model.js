import mongoose from "mongoose";
import MODEL_NAMES from '../../../utils/modelNames.js'
const categorySchema = mongoose.Schema({
    categoryName:{
        type:String,
        required:true
    },
    categoryLogo:{
        type:String,
        required:true
    },
    status:{
        type:String,
        enum:['ACTIVE','INACTIVE'],
        default:'ACTIVE'
    },
    isActive:{
        type:Boolean,
        default:true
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
        type:mongoose.Types.ObjectId,
        ref:MODEL_NAMES.ADMIN_PROFILE
    },
    modifedBy:{
        type:mongoose.Types.ObjectId,
        ref:MODEL_NAMES.ADMIN_PROFILE
    }

})

export default mongoose.models[MODEL_NAMES.CATEGORY] ||
mongoose.model(MODEL_NAMES.CATEGORY, categorySchema);