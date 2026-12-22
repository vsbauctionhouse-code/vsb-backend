import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const invoiceSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        required: true,
        unique: true
    },

    invoiceKey: {
        type: String,
        required: true,
        unique: true
    },

    auctionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.AUCTION,
        required: true
    },

    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.PRODUCT,
        default: null
    },

    lotId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.LOT,
        default: null
    },

    winnerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER,
        required: true
    },

    winningBidId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.BID,
        required: true
    },

    hammerPrice: {
        type: Number,
        required: true
    },

    taxAmount: {
        type: Number,
        default: 0
    },

    totalAmount: {
        type: Number,
        required: true
    },

    invoiceDate: {
        type: Date,
        default: Date.now
    },

    dueDate: {
        type: Date,
        default: null
    },

    invoiceUrl: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["GENERATED", "PAID", "CANCELLED"],
        default: "GENERATED"
    },

    invoiceData: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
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

const Invoice = mongoose.model(MODEL_NAMES.INVOICE, invoiceSchema);

export default Invoice;