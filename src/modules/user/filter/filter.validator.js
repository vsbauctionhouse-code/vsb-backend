import Joi from "joi";

const filterValidator = Joi.object({
    categoryId: Joi.array()
        .items(Joi.string().messages({
            "string.base": "Each category ID must be a string",
        }))
        .optional()
        .messages({
            "array.base":
                "Category ID must be an array",
        }),
    subCategoryId: Joi.array()
        .items(Joi.string().messages({
            "string.base": "Each subCategory ID must be a string",
        }))
        .optional()
        .messages({
            "array.base": "subCategoryId must be an array",
        }),
    minPrice: Joi.number().optional().messages({
        "number.base": "Min price must be a number",
    }),
    maxPrice: Joi.number().optional().messages({
        "number.base": "Max price must be a number",
    }),
    sort: Joi.number().optional().valid(1, -1).messages({
        "number.base": "Sort must be a number",
        "any.only": "Sort must be either 1 (asc) or -1 (desc)",
    }),
    type: Joi.array()
        .items(Joi.string().valid("LIVE", "UPCOMING", "PAST", "BUYNOW").messages({
            "string.base": "Each type must be a string",
            "any.only": "Each type must be one of LIVE, UPCOMING, PAST, BUYNOW",
        }))
        .optional()
        .messages({
            "array.base": "Type must be an array",
        }),
    startDate: Joi.date().optional().messages({
        "date.base": "Start date must be a valid date",
    }),
    sortBy: Joi.string().optional().valid("END-SOON", "NEW-LISTED").messages({
        "string.base": "sortBy must be a string",
        "any.only": "sortBy must be either END-SOON or NEW-LISTED",
    }),
    currentPage:Joi.string().optional(),
    pageSize:Joi.string().optional()
});

const auctionFilterValidator = Joi.object({
    auctionId: Joi.string().required(),
    categoryId: Joi.array()
        .items(Joi.string().messages({
            "string.base": "Each category ID must be a string",
        }))
        .optional()
        .messages({
            "array.base": "Category ID must be an array",
        }),
    subCategoryId: Joi.array()
        .items(Joi.string().messages({
            "string.base": "Each subCategory ID must be a string",
        }))
        .optional()
        .messages({
            "array.base": "subCategoryId must be an array",
        }),
    minPrice: Joi.number().optional().messages({
        "number.base": "Min price must be a number",
    }),
    maxPrice: Joi.number().optional().messages({
        "number.base": "Max price must be a number",
    }),
    sort: Joi.number().optional().valid(1, -1).messages({
        "number.base": "Sort must be a number",
        "any.only": "Sort must be either 1 (asc) or -1 (desc)",
    }),
    startDate: Joi.date().optional().messages({
        "date.base": "Start date must be a valid date",
    }),
    sortBy: Joi.string().optional().valid("END-SOON", "NEW-LISTED").messages({
        "string.base": "sortBy must be a string",
        "any.only": "sortBy must be either END-SOON or NEW-LISTED",
    }),
});

export { filterValidator, auctionFilterValidator };