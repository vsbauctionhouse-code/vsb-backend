import Joi from "joi";

const sellProductValidator = Joi.object({
    productIds: Joi.array().required()
})

const deleteValidator = Joi.object({
    id:Joi.string().required()
})

export {sellProductValidator,deleteValidator}