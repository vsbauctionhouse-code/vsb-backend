import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";
const adminRegisterSchema = new mongoose.Schema({
    fullName: String,
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    accessToken: String,
    fcmToken:String,
    status: {
        type: String,
        enum: ["ACTIVE", "INACTIVE"],
        default: "ACTIVE"
    },
    isActive: {
        type: Boolean,
        default: true
    },
    addedDate: {
        type: Date,
        default: Date.now
    },
    modifiedDate: {
        type: Date,
        default: Date.now
    }
});

export default
    mongoose.models[MODEL_NAMES.ADMIN_PROFILE] ||
    mongoose.model(MODEL_NAMES.ADMIN_PROFILE, adminRegisterSchema);