import Joi from 'joi';

const profileValidator = Joi.object({
    fullName: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "fullName must be a string"
        }),

    profilePhoto: Joi.string()
        .optional(),

    mobile: Joi.string()
        .pattern(/^[0-9]{10}$/)
        .optional()
        .messages({
            "string.pattern.base": "mobile must be a 10-digit number"
        }),

    dob: Joi.date()
        .max('now')
        .optional()
        .messages({
            "date.base": "dob must be a valid date",
            "date.max": "dob cannot be in the future"
        }),



})
    .min(1)
    .messages({
        "object.min": "At least one field must be provided to update the profile"
    })
    .options({ allowUnknown: false });

// const addressValidator = Joi.object({
//     addressLine1: Joi.string()
//         .trim()
//         .optional()
//         .messages({
//             "string.base": "addressLine1 must be a string"
//         }),

//     addressLine2: Joi.string()
//         .trim()
//         .optional()
//         .allow("")
//         .messages({
//             "string.base": "addressLine2 must be a string"
//         }),

//     locality: Joi.string()
//         .trim()
//         .optional()
//         .messages({
//             "string.base": "locality must be a string"
//         }),

//     pincode: Joi.string()
//         .pattern(/^[0-9]{6}$/)
//         .optional()
//         .messages({
//             "string.pattern.base": "pincode must be a valid 6-digit number"
//         }),

//     coordinates: Joi.array()
//         .items(Joi.number())
//         .length(2)
//         .required()
//         .messages({
//             "array.base": "coordinates must be an array",
//             "array.length": "coordinates must contain exactly 2 values [longitude, latitude]",
//             "any.required": "coordinates are required"
//         }),

//     addressFor: Joi.string()
//         .valid("DELIVERY", "BILLING")
//         .required()
//         .messages({
//             "any.only": "addressFor must be either DELIVERY or BILLING",
//             "any.required": "addressFor is required"
//         }),

//     addressType: Joi.string()
//         .valid("HOME", "OFFICE", "OTHER")
//         .when("addressFor", {
//             is: "DELIVERY",
//             then: Joi.required(),
//             otherwise: Joi.forbidden()
//         }),

//     isPrimary: Joi.boolean()
//         .when("addressFor", {
//             is: "DELIVERY",
//             then: Joi.required(),
//             otherwise: Joi.forbidden()
//         })
// })
//     .min(1)
//     .options({ allowUnknown: false });

export default profileValidator;