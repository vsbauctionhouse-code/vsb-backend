import Joi from "joi";

const signupValidator = Joi.object({
  fullName: Joi.string()
    .required()
    .messages({
      "string.base": "fullName must be a string",
      "string.empty": "Full name cannot be empty",
      "any.required": "Full name is required",
    }),

  email: Joi.string()
    .email()
    .required()
    .messages({
      "string.email": "Email must be a valid email address",
      "string.empty": "Email cannot be empty",
      "any.required": "Email is required",
    })
});

export {signupValidator};