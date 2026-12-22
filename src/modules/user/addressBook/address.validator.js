import Joi from "joi";

const addressValidator = Joi.object({
  addressLine1: Joi.string().trim().optional().messages({
    "string.base": "addressLine1 must be a string",
  }),

  addressLine2: Joi.string().trim().optional().allow("").messages({
    "string.base": "addressLine2 must be a string",
  }),

  locality: Joi.string().trim().optional().messages({
    "string.base": "locality must be a string",
  }),

  pincode: Joi.string()
    .pattern(/^[0-9]{6}$/)
    .optional()
    .messages({
      "string.pattern.base": "pincode must be a 6-digit number",
    }),
  addressType: Joi.string().valid("home", "work", "other").required().messages({
    "string.empty": "addressType is required",
    "any.only": "addressType must be one of home, work, or other",
  }),

  coordinates: Joi.array()
    .length(2)
    .items(Joi.number().required())
    .required()
    .messages({
      "array.base": "coordinates must be an array",
      "array.length":
        "coordinates must contain exactly 2 values [longitude, latitude]",
      "any.required": "coordinates are required",
    }),
  isPrimary: Joi.boolean().optional(),
  addressFor: Joi.string()
    .valid("Billing", "Shipping")
    .optional()
})
  .min(1)
  .messages({
    "object.min": "At least one address field must be provided",
  })
  .options({ allowUnknown: false });

const updateAddressValidator = Joi.object({
  addressLine1: Joi.string().trim().messages({
    "string.base": "addressLine1 must be a string",
  }),

  addressLine2: Joi.string().trim().allow("").messages({
    "string.base": "addressLine2 must be a string",
  }),

  locality: Joi.string().trim().messages({
    "string.base": "locality must be a string",
  }),

  pincode: Joi.string()
    .pattern(/^[0-9]{6}$/)
    .messages({
      "string.pattern.base": "pincode must be a 6-digit number",
    }),

  addressType: Joi.string()
    .valid("home", "work", "other")
    .messages({
      "any.only": "addressType must be one of home, work, or other",
    }),

  coordinates: Joi.array()
    .length(2)
    .items(Joi.number().required())
    .messages({
      "array.base": "coordinates must be an array",
      "array.length":
        "coordinates must contain exactly 2 values [longitude, latitude]",
    }),

  isPrimary: Joi.boolean(),
  addressFor: Joi.string()
    .valid("Billing", "Delivery")
    .optional()
})
  .min(1)
  .messages({
    "object.min": "At least one field must be provided for update",
  });
export { addressValidator, updateAddressValidator };
