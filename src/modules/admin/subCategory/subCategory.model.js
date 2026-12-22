import mongoose from "mongoose";
import MODEL_NAMES from "../../../utils/modelNames.js";

const subCategorySchema = new mongoose.Schema(
  {
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODEL_NAMES.CATEGORY,
      required: true,
    },

    subCategoryName: {
      type: String,
      required: true,
      trim: true,
    },

    subCategoryLogo: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE"],
      default: "ACTIVE",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODEL_NAMES.ADMIN_PROFILE,
    },

    modifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODEL_NAMES.ADMIN_PROFILE,
    }, 

    addedDate:{
        type:Date,
        default: Date.now
    },
    
    modifiedDate:{
        type:Date,
        default:Date.now
    }

  }
);

export default mongoose.models[MODEL_NAMES.SUB_CATEGORY] ||
  mongoose.model(MODEL_NAMES.SUB_CATEGORY, subCategorySchema);
