import mongoose, { Schema } from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const addressSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER,
    },
    addressLine1: {
        type: String,
    },
    addressLine2: {
        type: String,
    },
    locality: {
        type: String,
    },
    pincode: {
        type: String,
    },
    addressType: {
        type: String,
    },
    isPrimary: {
        type: Boolean,
        default: false,
    },
    coordinates: {
        type: [Number],
        required: true
    },
    addressFor: {
        type: String,
        enum: ["Delivery", "Billing"]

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
    addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER,
    },
    modifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER,
    },
});

export default mongoose.models[MODEL_NAMES.USER_ADDRESS] ||
    mongoose.model(MODEL_NAMES.USER_ADDRESS, addressSchema);
