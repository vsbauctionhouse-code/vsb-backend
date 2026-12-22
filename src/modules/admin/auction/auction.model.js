import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const auctionSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    auctionImage: {
        type: String,
        required: true,
    },
    streamURL: {
        type: String,
        trim: true,
    },
    productId: [
        {
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: MODEL_NAMES.PRODUCT,
                required: true,
            },
            isActive: {
                type: Boolean,
                default: true,
            },
        },
    ],
    lotId: [
        {
            lotId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: MODEL_NAMES.LOT,
                required: true,
                default: null,
            },
            isActive: {
                type: Boolean,
                default: true,
            },
        },
    ],
    startDate: {
        type: Date,
        required: true,
    },
    endDate: {
        type: Date,
        required: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    isLiveNotified: {
        type: Boolean,
        default: false
    },
    addedBy: {
        type: mongoose.Types.ObjectId,
        ref: MODEL_NAMES.ADMIN_PROFILE,
        required: false,
    },
    modifiedBy: {
        type: mongoose.Types.ObjectId,
        ref: MODEL_NAMES.ADMIN_PROFILE,
        required: false,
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

const Auction =
    mongoose.models[MODEL_NAMES.AUCTION] ||
    mongoose.model(MODEL_NAMES.AUCTION, auctionSchema);

export default Auction;