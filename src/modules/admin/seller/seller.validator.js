import Joi from "joi";

const sellerValidator = Joi.object({
    sellerName: Joi.string()
        .min(2)
        .max(50)
        .required()
        .messages({
            "string.empty": "sellerName is required",
        }),

    sellerMobile: Joi.string()
        .pattern(/^[0-9]{10}$/)
        .required()
        .messages({
            "string.pattern.base": "sellerMobile must be a valid 10-digit number",
            "string.empty": "sellerMobile is required",
        }),

    sellerEmail: Joi.string()
        .email()
        .required()
        .messages({
            "string.email": "sellerEmail must be a valid email",
            "string.empty": "sellerEmail is required",
        }),

    status: Joi.string()
        .valid("ACTIVE", "INACTIVE")
        .default("ACTIVE"),
});

const sellerStatusValidator = Joi.object({
    _id: Joi.string()
        .required()
        .messages({
            "string.empty": "_id is required",
            "any.required": "_id is required",
        }),

    status: Joi.boolean()
        .required()
        .messages({
            "boolean.base": "status must be true or false",
            "any.required": "status is required",
        }),
});


const updateValidator = Joi.object({
    id: Joi.string()
        .required()
        .messages({
            "string.empty": "id is required",
            "any.required": "id is required",
        }),

    sellerName: Joi.string().min(2).max(50),

    sellerMobile: Joi.string()
        .pattern(/^[0-9]{10}$/)
        .messages({
            "string.pattern.base": "sellerMobile must be a 10-digit number",
        }),

    sellerEmail: Joi.string()
        .email()
        .messages({
            "string.email": "sellerEmail must be a valid email",
        }),

    status: Joi.string()
        .valid("ACTIVE", "INACTIVE")
})
    .or("sellerName", "sellerMobile", "sellerEmail", "status")
    .messages({
        "object.missing": "At least one field must be provided to update",
    });



export { sellerValidator, sellerStatusValidator ,updateValidator};
