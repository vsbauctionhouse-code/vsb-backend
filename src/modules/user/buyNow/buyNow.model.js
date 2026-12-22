import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const buyNowSchema = mongoose.Schema({
    productId: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: MODEL_NAMES.PRODUCT,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER,
    },
    address: {
        addressLine1: { type: String },
        addressLine2: { type: String },
        locality:     { type: String },
        pincode:      { type: String },
        addressType:  { type: String },
        isPrimary:    { type: Boolean },
        coordinates:  { type: [Number] },
    },
    price: {
        type: Number,
    },
    paymentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.PAYMENT,
    },
    deliveryType: {
        type: String,
        enum: ["pickup", "delivery"],
        required: true,
    },
    orderStatus: {
        type: String,
        enum: ["pending", "paid", "processing", "delivered", "cancelled"],
        default: "pending",
    },
    razorpayOrderId: {
        type: String,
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
        ref: MODEL_NAMES.ADMIN_PROFILE,
    },
    paymentStatus:{
        type:String,
        enum:["pending","success","failure"],
        default:"pending"
    }
});

export default mongoose.model(MODEL_NAMES.BUY_NOW, buyNowSchema);