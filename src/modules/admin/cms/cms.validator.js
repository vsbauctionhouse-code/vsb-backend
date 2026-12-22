import Joi from "joi";

const AboutUsValidations = Joi.object({
  id: Joi.string(),
  title: Joi.string().required().messages({
    "string.empty": "About Us title is required",
    "any.required": "About Us title is required",
  }),
  description: Joi.string().required().messages({
    "string.empty": "description is required",
    "any.required": "description isrequired",
  }),
});

const TermsAndConditionsValidations = Joi.object({
  id: Joi.string(),
  title: Joi.string().required().messages({
    "string.empty": "Terms and conditions title is required",
    "any.required": "Terms and conditions title is required",
  }),

  description: Joi.string().required().messages({
    "string.empty": "Terms and conditions description is required",
    "any.required": "Terms and conditions description is required",
  }),
});

export const validateAboutUs = (req, res, next) => {
  const { error } = AboutUsValidations.validate(req.body, {
    abortEarly: false,
  });
  if (error) {
    const message = error.details[0].message;
    return res.status(400).json({ code: 400, message: message, data: message });
  }
  next();
};

export const validateTermsAndConditions = (req, res, next) => {
  const { error } = TermsAndConditionsValidations.validate(req.body, {
    abortEarly: false,
  });
  if (error) {
    const message = error.details[0].message;
    return res.status(400).json({ code: 400, message: message, data: message });
  }
  next();
};
