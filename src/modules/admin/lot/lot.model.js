import mongoose from 'mongoose';
import MODEL_NAMES from '../../../utils/modelNames.js';

const lotSchema = mongoose.Schema({
    lotName:{
        type:String,
        required:true
    },
    lotDescription:{
        type:String
    },
    lotImage:{
        type:String
    },
    productIds:{
        type:[mongoose.Schema.Types.ObjectId],
        ref:MODEL_NAMES.PRODUCT
    },
    estimatePrice:{
        type:Number,
        required:true
    },
    reservePrice:{
        type:Number,
        required:true
    },
    stepBid:{
        type:Number,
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
});

export default mongoose.models[MODEL_NAMES.LOT] ||
mongoose.model(MODEL_NAMES.LOT,lotSchema);