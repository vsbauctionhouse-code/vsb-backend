import Joi from "joi";

const objectId = Joi.string()
  .regex(/^[0-9a-fA-F]{24}$/)
  .messages({
    "string.pattern.base": "Invalid MongoDB ObjectId",
  });

const productValidator = Joi.object({
  productName: Joi.string().trim().required().messages({
    "string.empty": "productName is required",
    "any.required": "productName is required",
  }),

  categoryId: objectId.required().messages({
    "any.required": "categoryId is required",
  }),

  subCategoryId: objectId.optional().allow("null"),
  sellerId: objectId.required().messages({
    "any.required": "sellerId is required",
  }),

  productPhotos: Joi.array().items(Joi.string()).min(1).required().messages({
    "array.base": "productPhotos must be an array",
    "array.min": "At least one product photo is required",
    "any.required": "productPhotos is required",
  }),

  productDescription: Joi.string().required().messages({
    "string.empty": "productDescription is required",
    "any.required": "productDescription is required",
  }),

  reservePrice: Joi.number().positive().required().messages({
    "number.base": "reservePrice must be a number",
    "any.required": "reservePrice is required",
  }),

  estimatePrice: Joi.number().positive().required().messages({
    "number.base": "estimatePrice must be a number",
    "any.required": "estimatePrice is required",
  }),

  sellPrice: Joi.number().positive().required().messages({
    "number.base": "sellPrice must be a number",
    "any.required": "sellPrice is required",
  }),
  stepBid: Joi.number().positive().required(),

  status: Joi.string().valid("ACTIVE", "INACTIVE").optional().messages({
    "any.only": "status must be ACTIVE or INACTIVE",
  }),
});


const updateProductValidator = Joi.object({
  id: objectId.required().messages({
    "any.required": "id is required",
  }),

  productName: Joi.string().trim(),
  categoryId: objectId,
  subCategoryId: objectId.optional().allow("null"),
  sellerId: objectId,
  productPhotos: Joi.array().items(Joi.string()).min(1).messages({
    "array.base": "productPhotos must be an array",
    "array.min": "At least one product photo is required",
  }),
  productDescription: Joi.string(),
  reservePrice: Joi.number().positive(),
  estimatePrice: Joi.number().positive(),
  sellPrice: Joi.number().positive(),
  stepBid:Joi.number().positive(),
  status: Joi.string().valid("ACTIVE", "INACTIVE"),
})
  .and("id")
  .or(
    "productName",
    "categoryId",
    "subCategoryId",
    "sellerId",
    "productPhotos",
    "productDescription",
    "reservePrice",
    "estimatePrice",
    "sellPrice",
    "stepBid",
    "status"
  )
  .messages({
    "object.missing": "At least one field must be provided to update",
  });


export  {productValidator,updateProductValidator};
