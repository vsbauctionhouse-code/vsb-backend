import Joi from "joi";

const auctionValidator = Joi.object({
  title: Joi.string().required().messages({
    "string.empty": "Auction title is required",
    "any.required": "Auction title is required",
  }),
  startDate: Joi.date().required().messages({
    "date.empty": "Start date is required",
    "any.required": "Start date is required",
  }),
  endDate: Joi.date().required().messages({
    "date.empty": "End date is required",
    "any.required": "End date is required",
  }),
  productId: Joi.array()
    .items(Joi.string().length(24).hex())
    .min(1)
    .required()
    .messages({
      "array.base": "productId must be an array",
      "array.min": "At least one productId is required",
      "string.length": "Invalid ObjectId length",
    }),
  streamURL: Joi.string().optional().allow(""),
  lotId: Joi.array()
    .items(Joi.string().length(24).hex().allow(""))
    .optional()
    .allow(null, "")
    .messages({
      "array.base": "lotId must be an array",
      "string.length": "Invalid ObjectId length",
      "string.hex": "Invalid ObjectId format",
    }),
});

const updateAuctionValidator = Joi.object({
  id: Joi.string()
    .length(24)
    .hex()
    .required()
    .messages({
      "any.required": "Auction id is required",
      "string.length": "Invalid Auction id length",
      "string.hex": "Invalid Auction id format",
    }),

  title: Joi.string().optional().messages({
    "string.empty": "Auction title cannot be empty",
  }),

  startDate: Joi.date().iso().optional().messages({
    "date.base": "Invalid start date",
    "date.format": "Start date must be in ISO format (YYYY-MM-DDTHH:mm:ss)"
  }),

  endDate: Joi.date().iso().optional().messages({
    "date.base": "Invalid end date",
    "date.format": "End date must be in ISO format (YYYY-MM-DDTHH:mm:ss)"
  }),

  productId: Joi.array()
    .items(Joi.string().length(24).hex())
    .min(1)
    .optional()
    .messages({
      "array.base": "productId must be an array",
      "string.length": "Invalid ObjectId length",
      "string.hex": "Invalid ObjectId format",
    }),

  lotId: Joi.array()
    .items(Joi.string().length(24).hex())
    .optional()
    .messages({
      "array.base": "lotId must be an array",
      "string.length": "Invalid ObjectId length",
      "string.hex": "Invalid ObjectId format",
    }),

  streamURL: Joi.string().optional().allow(""),
})
  .or(
    "title",
    "startDate",
    "endDate",
    "productId",
    "lotId",
    "StreamURL"
  )
  .messages({
    "object.missing": "At least one field is required to update the auction",
  });

export { auctionValidator, updateAuctionValidator };