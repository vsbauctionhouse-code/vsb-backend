import Joi from 'joi';

const categoryValidate = Joi.object({
    categoryName:Joi.string().required(),
    status:Joi.string().allow('ACTIVE','INACTIVE').optional(),
    isActive:Joi.boolean().optional(),
});

export default categoryValidate;
