import Joi from "joi";

const purchaseValidator = Joi.object({
  productId: Joi.array()
    .items(
      Joi.string()
        .regex(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
          "string.empty": "Product ID is required",
          "string.pattern.base": "Invalid Product ID format",
        })
    )
    .min(1)
    .required()
    .messages({
      "array.base": "Product ID must be an array",
      "array.min": "At least one Product ID is required",
      "any.required": "Product ID is required",
    }),

  addressId: Joi.string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional()
    .allow("")
    .messages({
      "string.empty": "Address ID is required",
      "any.required": "Address ID is required",
      "string.pattern.base": "Invalid Address ID format",
    }),

  deliveryType: Joi.string()
    .valid("pickup", "delivery")
    .required()
    .messages({
      "any.only": "Delivery type must be either pickup or delivery",
      "any.required": "Delivery type is required",
    }),
});

const verifyPaymentValidator = Joi.object({
  razorpay_order_id: Joi.string().required(),
  razorpay_payment_id: Joi.string().required(),
  razorpay_signature: Joi.string().required()
});

export { purchaseValidator, verifyPaymentValidator };