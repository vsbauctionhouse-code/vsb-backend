import Joi from "joi";

const userSellingValidator = Joi.object({
    categoryId: Joi.string()
        .regex(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
            "string.pattern.base": "Invalid categoryId",
            "any.required": "categoryId is required"
        }),

    country: Joi.string()
        .trim()
        .required()
        .messages({
            "any.required": "country is required"
        }),

    city: Joi.string()
        .trim()
        .allow(null, ""),

    acquiredFrom: Joi.string()
        .trim()
        .allow(null, ""),

    listingPeriod: Joi.string()
        .trim()
        .required()
        .messages({
            "any.required": "listingPeriod is required"
        }),

    photos: Joi.array()
        .items(Joi.string().trim())
        .min(1)
        .required()
        .messages({
            "array.base": "photos must be an array",
            "array.min": "at least one photo is required",
            "any.required": "photos are required"
        }),


     sellType: Joi.string()
        .optional() ,  

    description: Joi.string()
        .trim()
        .allow("", null)
});

export const mySellValidator = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(10)
});

export default userSellingValidator;