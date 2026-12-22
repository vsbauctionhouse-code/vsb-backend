import Joi from "joi";

//for deposit amount
const orderValidator = Joi.object({
    amount: Joi.number().positive().required(),

    paymentType: Joi.string()
        .valid("DEPOSIT")
        .required()
})

//for deposit amount
const paymentVerifyValidator = Joi.object({

    orderId: Joi.string()
        .required()
        .messages({
            "string.empty": "OrderId is required",
            "any.required": "OrderId is required"
        }),

    paymentId: Joi.string()
        .required()
        .messages({
            "string.empty": "PaymentId is required",
            "any.required": "PaymentId is required"
        }),

    signature: Joi.string()
        .required()
        .messages({
            "string.empty": "Signature is required",
            "any.required": "Signature is required"
        })

});


//for placing bid
const objectId = Joi.string().length(24).hex();

const bidValidator = Joi.object({
    auctionId: objectId.required(),
    productId: objectId.optional().allow(""),
    lotId: objectId.optional().allow(""),
    sellerId: objectId.optional().allow(""),
    bidAmount: Joi.number().positive().required()
}).or("productId", "lotId");


//for getting current bid
const currentBidValidator = Joi.object({
    auctionId: objectId.required(),
    productId: objectId.optional(),
    lotId: objectId.optional()
}).or("productId", "lotId")

export {orderValidator,paymentVerifyValidator ,bidValidator ,currentBidValidator};