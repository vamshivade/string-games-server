const Joi = require("joi");
// subscriber  validation 
const emailSchema = Joi.string()
  .trim()
  .email({
    minDomainSegments: 1,
    tlds: { allow: ['com'] },
  })
  .required()
  .label('Email');
const subscriberSchema = Joi.object({
    email: emailSchema,
});
module.exports = {
    subscriberSchema,
};
  
