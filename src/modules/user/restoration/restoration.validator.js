
import Joi from "joi";

const restorationValidator = Joi.object({
    name: Joi.string()
        .trim()
        .required()
        .messages({
            "string.base": "name must be a string",
            "string.empty": "name is required",
            "any.required": "name is required",
        }),

    phoneNumber: Joi.string()
        .pattern(/^[0-9]{10}$/)
        .required()
        .messages({
            "string.pattern.base":
                "phoneNumber must be a 10-digit number",
            "string.empty": "phoneNumber is required",
            "any.required": "phoneNumber is required",
        }),

    email: Joi.string()
        .trim()
        .email()
        .required()
        .messages({
            "string.email": "email must be valid",
            "string.empty": "email is required",
            "any.required": "email is required",
        }),

    categoryId: Joi.string()
        .required()
        .messages({
            "string.empty": "categoryId is required",
            "any.required": "categoryId is required",
        }),

    description: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "description must be a string",
        }),

    uploadPhotos: Joi.array()
        .items(Joi.string())
        .optional()
        .messages({
            "array.base": "uploadPhotos must be an array",
        }),

    typeOfService: Joi.string()
        .valid("cleaning", "restoration")
        .optional()
        .messages({
            "any.only":
                "typeOfService must be cleaning or restoration",
        }),

    itemLocation: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "itemLocation must be a string",
        }),

    acquiredFrom: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "acquiredFrom must be a string",
        }),

    status: Joi.string()
        .valid(
            "pending",
            "in_progress",
            "completed"
        )
        .optional()
        .messages({
            "any.only":
                "status must be pending, in_progress or completed",
        }),

    isDeleted: Joi.boolean()
        .optional(),

    isActive: Joi.boolean()
        .optional(),

    addedBy: Joi.string()
        .optional()
        .allow(""),

    modifiedBy: Joi.string()
        .optional()
        .allow(""),
})
    .options({ allowUnknown: false });

const updateRestorationValidator = Joi.object({

    name: Joi.string()
        .trim()
        .messages({
            "string.base": "name must be a string",
        }),

    phoneNumber: Joi.string()
        .pattern(/^[0-9]{10}$/)
        .messages({
            "string.pattern.base":
                "phoneNumber must be a 10-digit number",
        }),

    email: Joi.string()
        .trim()
        .email()
        .messages({
            "string.email": "email must be valid",
        }),

    categoryId: Joi.string()
        .messages({
            "string.base": "categoryId must be a string",
        }),

    description: Joi.string()
        .trim()
        .messages({
            "string.base": "description must be a string",
        }),

    uploadPhotos: Joi.array()
        .items(Joi.string())
        .messages({
            "array.base": "uploadPhotos must be an array",
        }),

    typeOfService: Joi.string()
        .valid("cleaning", "restoration")
        .messages({
            "any.only":
                "typeOfService must be cleaning or restoration",
        }),

    itemLocation: Joi.string()
        .trim()
        .messages({
            "string.base": "itemLocation must be a string",
        }),

    acquiredFrom: Joi.string()
        .trim()
        .messages({
            
            "string.base": "acquiredFrom must be a string",
        }),
})
.min(1)
.messages({
    "object.min":
        "At least one field must be provided for update",
})
.options({ allowUnknown: false });
  
export { restorationValidator, updateRestorationValidator };
