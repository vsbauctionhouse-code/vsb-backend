import Joi from "joi";

export const requestStatusValidator = Joi.object({
    id: Joi.string()
        .regex(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
            "string.pattern.base": "Invalid id",
            "any.required": "id is required"
        }),

    status: Joi.string()
        .valid("Approved", "Rejected")
        .required()
        .messages({
            "any.only": "status must be Approved or Rejected",
            "any.required": "status is required"
        }),

    // the user needs to know why a request was rejected
    message: Joi.string()
        .trim()
        .max(500)
        .when("status", {
            is: "Rejected",
            then: Joi.required(),
            otherwise: Joi.string().trim().max(500).allow("").default("")
        })
        .messages({
            "string.empty": "message is required when rejecting",
            "any.required": "message is required when rejecting",
            "string.max": "message can have at most 500 characters"
        })
});
