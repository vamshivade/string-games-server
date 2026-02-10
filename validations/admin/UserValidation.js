const Joi = require("joi");
// KYC Setting schema
const updateUserSchema = Joi.object({
    first_name: Joi.string().required().label('First Name'),
    last_name: Joi.string().required().label('Last Name'),
    email: Joi.string().trim().email({minDomainSegments: 1,tlds: { allow: ['com'] },}).required().label('Email'),
    // mobile: Joi.number().required().label('Mobile'),
    // country_code: Joi.string(),
    // address: Joi.string(),
    // city: Joi.string(),
    // country: Joi.string(),
    // state: Joi.string(),
    // zip: Joi.number(),
    email_verify: Joi.boolean(),
    sms_verify: Joi.boolean(),
    kv: Joi.boolean(),
    ts: Joi.boolean(),
    tv: Joi.boolean(),
});
const notificationSend = Joi.object({
    subject: Joi.string().required().label('Subject'),
    message: Joi.string().required().label('Message'),
});
module.exports = {
    updateUserSchema,
    notificationSend
};
