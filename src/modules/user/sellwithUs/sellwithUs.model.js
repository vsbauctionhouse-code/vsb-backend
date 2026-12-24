import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const userSellingSchema = mongoose.Schema({
    categoryId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:MODEL_NAMES.CATEGORY
    },
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:MODEL_NAMES.USER_REGISTER
    },
    country:{
        type:String
    },
    city:{
        type:String,
        default:null
    },
    acquiredFrom:{
        type:String,
        default:null
    },
    listingPeriod:{
        type:String,
        required:true
    },
    photos:{
        type:[String],
        required:true
    },
    description:{
        type:String
    },
    isActive:{
        type:Boolean,
        default:true
    },
    isListed:{
        type:Boolean,
        default:false
    },
    sellType : {
        type : String
    },
    // admin decision, empty until the admin approves or rejects
    requestStatus:{
        type:String,
        enum:["Approved","Rejected",null],
        default:null
    },
    adminMessage:{
        type:String,
        default:""
    },
    addedData:{
        type:Date,
        default: Date.now
    },
    modifiedDate:{
        type:Date,
        default:Date.now
    }
})

export default mongoose.model(MODEL_NAMES.USER_SELLING,userSellingSchema);