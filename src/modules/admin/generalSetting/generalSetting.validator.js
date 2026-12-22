import Joi from "joi";

const generalSettingValidator = Joi.object({
    depositAmount:Joi.number().required(),
    tax: Joi.number().optional()
})

export {generalSettingValidator};