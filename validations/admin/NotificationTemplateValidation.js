const Joi = require("joi");
// KYC Setting schema
const NotifcationTemplteValidation = Joi.object({
    name: Joi.string().required().label('Name'),
    subject: Joi.string().label('Subject'),
    email_body: Joi.string(),
    sms_body: Joi.string(),
    shortcodes: Joi.string(),
    email_status: Joi.boolean().label('Email Status'),
    sms_status: Joi.boolean().label('SMS Status'),
});
module.exports = {
    NotifcationTemplteValidation,
};