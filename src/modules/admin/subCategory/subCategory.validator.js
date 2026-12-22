import Joi from "joi";

const subCategoryValidator = Joi.object({
    categoryId: Joi.string()
        .required()
        .messages({
            "string.empty": "categoryId is required",
            "any.required": "categoryId is required",
        }),

    subCategoryName: Joi.string()
        .min(2)
        .max(50)
        .required()
        .messages({
            "string.empty": "subCategoryName is required",
            "string.min": "subCategoryName must be at least 2 characters",
            "string.max": "subCategoryName must not exceed 50 characters",
            "any.required": "subCategoryName is required",
        }),
    isActive: Joi.boolean()
        .optional(),
});

export default subCategoryValidator;
