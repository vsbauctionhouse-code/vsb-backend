import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const adminNotificationSchema = new mongoose.Schema({
    title:{
        type:String,
        required:true
    },
    body:{
        type:String,
        required:true
    },
    type:{
        type:String,
        enum:["buyNow","sellRequest" , "auctionWinner"]
    },
    isRead:{
        type:Boolean,
        default:false
    },
    addedDate:{
        type:Date,
        default:Date.now
    },
    modifiedDate:{
        type:Date,
        default:Date.now
    }
});

const AdminNotification = mongoose.model(MODEL_NAMES.ADMIN_NOTIFICATION,adminNotificationSchema);

export default AdminNotification;