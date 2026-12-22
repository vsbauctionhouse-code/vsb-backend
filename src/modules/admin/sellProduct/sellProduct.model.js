import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const sellProductSchema = mongoose.Schema({
    productIds: [
        {
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: MODEL_NAMES.PRODUCT,
            },
            isActive: {
                type: Boolean,
                default: true,
            },
        },
    ],
    isActive: {
        type: Boolean,
        default: true,
    },
    status: {
        type: String,
        enum: ["ACTIVE", "INACTIVE"],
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
        ref: MODEL_NAMES.ADMIN_PROFILE,
    },
    modifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.ADMIN_PROFILE,
    },
});

export default mongoose.model(MODEL_NAMES.SELL_PRODUCT, sellProductSchema);