import Joi from "joi";

const emailValidator = Joi.object({
  email: Joi.string().email().required(),
  fcmToken: Joi.string().allow("", null).optional()
});

export { emailValidator };
