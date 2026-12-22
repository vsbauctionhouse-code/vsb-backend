
import mongoose, { mongo } from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const restorationSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER,
    },
    
    name: {
        type: String,
        required: true,
        trim: true,
    },

    phoneNumber: {
        type: String,
        required: true,
        trim: true,
        match: /^[0-9]{10}$/
    },

    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        match: /^\S+@\S+\.\S+$/
    },

    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.CATEGORY,
        required: true,
    },

    description: {
        type: String,
        trim: true,
    },

    uploadPhotos: [{
        type: String
    }],

    typeOfService: {
        type: String,
        enum: ["cleaning", "restoration"],
    },

    itemLocation: {
        type: String,
        trim: true,
    },

    acquiredFrom: {
        type: String,
        trim: true,
    },

    status: {
        type: String,
        enum: ["pending", "in_progress", "completed"],
        default: "pending",
    },

    isDeleted: {
        type: Boolean,
        default: false,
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
    },
    addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER
    },
    modifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER
    }
})

export default mongoose.model(MODEL_NAMES.RESTORATION, restorationSchema);