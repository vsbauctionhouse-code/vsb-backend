import Joi from "joi";

// reusable ObjectId validator
const objectId = Joi.string()
  .regex(/^[0-9a-fA-F]{24}$/)
  .messages({
    "string.pattern.base": "Invalid productId",
  });

const lotValidator = Joi.object({
  lotName: Joi.string()
    .required()
    .messages({
      "string.base": "lotName should be a string",
      "string.empty": "lotName cannot be empty",
      "any.required": "lotName is required",
    }),

  lotDescription: Joi.string()
    .optional()
    .messages({
      "string.base": "lotDescription should be a string",
      "string.empty": "lotDescription cannot be empty",
    }),

  productIds: Joi.array()
    .items(objectId)
    .min(2)
    .required()
    .messages({
      "array.base": "productIds must be an array",
      "array.min": "At least 2 products are required in a lot",
      "any.required": "productIds is required",
    }),

  estimatePrice: Joi.string()
    .pattern(/^\d+$/)
    .required()
    .messages({
      "string.base": "estimatePrice should be a string",
      "string.empty": "estimatePrice cannot be empty",
      "string.pattern.base": "estimatePrice must be a numeric value",
      "any.required": "estimatePrice is required",
    }),

  reservePrice: Joi.string()
    .pattern(/^\d+$/)
    .required()
    .messages({
      "string.base": "reservePrice should be a string",
      "string.empty": "reservePrice cannot be empty",
      "string.pattern.base": "reservePrice must be a numeric value",
      "any.required": "reservePrice is required",
    }),

  stepBid: Joi.string()
    .pattern(/^\d+$/)
    .required()
    .messages({
      "string.base": "stepBid should be a string",
      "string.empty": "stepBid cannot be empty",
      "string.pattern.base": "stepBid must be a numeric value",
      "any.required": "stepBid is required",
    }),
});

const statusValidator = Joi.object({
  id: objectId
    .required()
    .messages({
      "any.required": "id is required",
      "string.empty": "id is required",
      "string.pattern.base": "Invalid productId"
    }),

  // status: Joi.boolean()
  //   .required()
  //   .messages({
  //     "any.required": "status is required",
  //     "boolean.base": "status must be a boolean"
  //   })
});


const updateLotValidator = Joi.object({
  id: objectId.required().messages({
    "any.required": "Lot id is required",
    "string.base": "Lot id must be a valid id",
  }),

  lotName: Joi.string().optional().messages({
    "string.base": "lotName should be a string",
    "string.empty": "lotName cannot be empty",
  }),

  lotDescription: Joi.string().optional().messages({
    "string.base": "lotDescription should be a string",
    "string.empty": "lotDescription cannot be empty",
  }),

  productIds: Joi.array()
    .items(objectId)
    .min(2)
    .optional()
    .messages({
      "array.base": "productIds must be an array",
      "array.min": "At least 2 products are required in a lot",
    }),

  estimatePrice: Joi.string()
    .pattern(/^\d+$/)
    .optional()
    .messages({
      "string.base": "estimatePrice should be a string",
      "string.empty": "estimatePrice cannot be empty",
      "string.pattern.base": "estimatePrice must be a numeric value",
    }),

  reservePrice: Joi.string()
    .pattern(/^\d+$/)
    .optional()
    .messages({
      "string.base": "reservePrice should be a string",
      "string.empty": "reservePrice cannot be empty",
      "string.pattern.base": "reservePrice must be a numeric value",
    }),

  stepBid: Joi.string()
    .pattern(/^\d+$/)
    .optional()
    .messages({
      "string.base": "stepBid should be a string",
      "string.empty": "stepBid cannot be empty",
      "string.pattern.base": "stepBid must be a numeric value",
    }),
})
  // At least one field (other than id) must be present
  .or(
    "lotName",
    "lotDescription",
    "productIds",
    "estimatePrice",
    "reservePrice",
    "stepBid"
  )
  .messages({
    "object.missing": "At least one field is required to update the lot",
  });

export { lotValidator, statusValidator,updateLotValidator };
