import MODEL_NAMES from "../../../utils/modelNames.js";
import mongoose from "mongoose";

const bidSchema = mongoose.Schema({
  auctionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: MODEL_NAMES.AUCTION,
    required: true,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: MODEL_NAMES.PRODUCT,
    default: null,
  },
  lotId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: MODEL_NAMES.LOT,
    default: null,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: MODEL_NAMES.USER_REGISTER,
    required: true,
  },
  bidAmount: {
    type: Number,
    required: true,
  },
  // paymentId: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: MODEL_NAMES.PAYMENT,
  //   required: true,
  // },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: MODEL_NAMES.SELLER,
    default: null,
    set: (value) => {
      if (!value || value === "") return null;
      return value;
    },
  },
  isHighest:{
    type:Boolean,
    default:false
  },
  isWinner:{
    type:Boolean,
    default:false
  },
  status: {
    type: String,
    default: "ACTIVE",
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

const Bid = mongoose.model(MODEL_NAMES.BID, bidSchema);

const depositSchema = mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: MODEL_NAMES.USER_REGISTER,
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "paid", "refunded"],
  },
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: MODEL_NAMES.PAYMENT,
  },
  createdAt: {
    type: Date,
  },
  refundedAt: {
    type: Date,
  },
  addedDate: {
    type: Date,
    default: Date.now,
  },
  modifiedBy: {
    type: Date,
    default: Date.now,
  },
});

const Deposit = mongoose.model(MODEL_NAMES.DEPOSIT, depositSchema);

const paymentSchema = mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: MODEL_NAMES.USER_REGISTER,
    required: true,
  },
  paymentType: {
    type: String,
    enum: ["DEPOSIT", "REFUND","BUYNOW"],
    required: true,
  },
  orderId: {
    type: String,
    required: true,
  },
  paymentId: {
    type: String,
  },
  amount: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ["CREATED", "PAID", "FAILED", "REFUNDED"],
    default: "CREATED",
    required: true,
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

const Payment = mongoose.model(MODEL_NAMES.PAYMENT, paymentSchema);

// const pendingBidSchema = new mongoose.Schema(
//   {
//     orderId: {
//       type: String,
//       required: true,
//       unique: true,
//     },

//     auctionId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: MODEL_NAMES.AUCTION,
//       required: true,
//     },

//     productId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: MODEL_NAMES.PRODUCT,
//       default: null,
//     },

//     lotId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: MODEL_NAMES.LOT,
//       default: null,
//     },

//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: MODEL_NAMES.USER_REGISTER,
//       required: true,
//     },

//     sellerId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: MODEL_NAMES.SELLER,
//       default: null,
//       set: (value) => {
//       if (!value || value === "") return null;
//       return value;
//     },
//     },

//     bidAmount: {
//       type: Number,
//       required: true,
//     },

//     status: {
//       type: String,
//       enum: ["PENDING", "COMPLETED", "FAILED"],
//       default: "PENDING",
//     },
//   },
//   { timestamps: true },
// );

// const PendingBid = mongoose.model(MODEL_NAMES.PENDING_BID, pendingBidSchema);

export { Bid, Deposit, Payment};
