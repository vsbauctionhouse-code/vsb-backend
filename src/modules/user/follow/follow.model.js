import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const userFollowSchema = mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.PRODUCT,
        default: null,
        set: (value) => value === "" ? null : value
    },
    lotId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.LOT,
        default: null,
        set: (value) => value === "" ? null : value
    },
    auctionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.AUCTION
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER
    },
    isFollow: {
        type: Boolean
    },
    isActive: {
        type: Boolean,
        default: true
    },
    addedDate: {
        type: Date,
        default: Date.now
    },
    modifieDate: {
        type: Date,
        default: Date.now
    }
})

const auctionFollowSchema = mongoose.Schema({
    auctionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.AUCTION
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: MODEL_NAMES.USER_REGISTER
    },
    isFollow: {
        type: Boolean
    },
    isActive: {
        type: Boolean,
        default: true
    },
    addedDate: {
        type: Date,
        default: Date.now
    },
    modifieDate: {
        type: Date,
        default: Date.now
    }

})

const AuctionFollow = mongoose.model(MODEL_NAMES.AUCTION_FOLLOW,auctionFollowSchema);
export {AuctionFollow};

export default mongoose.model(MODEL_NAMES.USER_FollOW, userFollowSchema);
