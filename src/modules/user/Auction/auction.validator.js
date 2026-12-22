import Joi from 'joi';

const auctionTypeValidator = Joi.object({
    auctionType: Joi.string()
        .valid("upcoming", "live", "past")
        .optional()
        .messages({
            "string.base": "auctionType must be a string",
            "any.only": "auctionType must be one of upcoming, live, or past"
        }),
    searchData:Joi.string()
                .optional()
}).options({ allowUnknown: false });

export {auctionTypeValidator};