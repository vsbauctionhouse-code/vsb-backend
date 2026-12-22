import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";
const userProfileSchema = mongoose.Schema({
    fullName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    otp: {
        type: String,
    },
    accessToken: {
        type: String,
    },

    session: [
        {
            accessToken: { type: String, required: true },
            fcmToken: { type: String, default: null },
            deviceType: { type: String, default: null },
            deviceId: { type: String, default: null },
            loginAt: { type: Date, default: Date.now },
            logoutAt: { type: Date, default: null },
        },
    ],
    status: {
        type: String,
        enum: ["ACTIVE", "INACTIVE"],
        default: "ACTIVE",
    },
    fcmToken: {
        type: String
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    addedDate: {
        type: Date,
        default: Date.now,
    },
    modifiedDate: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.model[MODEL_NAMES.USER_REGISTER] ||
    mongoose.model(MODEL_NAMES.USER_REGISTER, userProfileSchema);
