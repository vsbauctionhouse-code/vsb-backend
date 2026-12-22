import mongoose from 'mongoose';
import MODEL_NAMES from '../../../utils/modelNames.js'
const sellerScehma = mongoose.Schema({
    sellerName:{
        type:String,
        required:true
    },
    sellerMobile:{
        type:String,
        required:true
    },
    sellerEmail:{
        type:String,
        required:true
    },
    sellerPhoto:{
        type:String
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

export default mongoose.models[MODEL_NAMES.SELLER] ||
mongoose.model(MODEL_NAMES.SELLER,sellerScehma);