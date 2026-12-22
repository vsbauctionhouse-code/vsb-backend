import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const notificationSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER,
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ["WIN", "LOSS", "INFO", "ALERT"],
        default: "INFO",
    },
    isRead: {
        type: Boolean,
        default: false,
    },
    addedDate:{
        type:Date,
        default:Date.now
    },
    modifiedDate:{
        type:Date,
        default:Date.now
    }
})

export default mongoose.model(MODEL_NAMES.NOTIFICATION,notificationSchema);