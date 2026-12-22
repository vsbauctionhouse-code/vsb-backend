import mongoose from 'mongoose';
import MODEL_NAMES from '../../../utils/modelNames.js';

const productSchema = mongoose.Schema({
    productName: {
        type: String,
        required: true
    },
    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.CATEGORY,
        required: true
    },
    subCategoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.SUB_CATEGORY,
        default: null,
        set: v => (v === "null" ? null : v)
    },
    sellerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.SELLER,
        required: true
    },
    productPhotos: {
        type: [String],
        required: true
    },
    productDescription: {
        type: String,
        required: true
    },
    reservePrice: {
        type: Number,
        required: true
    },
    estimatePrice: {
        type: Number,
        required: true
    },
    sellPrice: {
        type: Number,
        required: true
    },
    stepBid:{
        type:Number,
        required:true
    },
    status: {
        type: String,
        enum: ['ACTIVE', 'INACTIVE'],
        default: 'ACTIVE'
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
        type: mongoose.Types.ObjectId,
        ref: MODEL_NAMES.ADMIN_PROFILE
    },
    modifedBy: {
        type: mongoose.Types.ObjectId,
        ref: MODEL_NAMES.ADMIN_PROFILE
    }
})

export default mongoose.models[MODEL_NAMES.PRODUCT] ||
    mongoose.model(MODEL_NAMES.PRODUCT, productSchema);    