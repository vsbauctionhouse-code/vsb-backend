import Joi from "joi";

const ListDetailValidator = Joi.object({
    transportCost: Joi.string().trim().optional().messages({
        "string.base": "Transport cost must be a string",
    }),

    purchaseInfo: Joi.string().trim().optional().messages({
        "string.base": "Purchase info must be a string",
    }),

    contactInfo: Joi.string().trim().optional().messages({
        "string.base": "Contact info must be a string",
    })
});

export { ListDetailValidator };