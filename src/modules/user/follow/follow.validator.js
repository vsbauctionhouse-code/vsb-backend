import Joi from "joi";

const followValidator = Joi.object({
    productId:Joi.string().optional(),
    lotId:Joi.string().optional(),
    auctionId:Joi.string().required()
}).min(1).or(
    "productId",
    "lotId"
)

export {followValidator};
