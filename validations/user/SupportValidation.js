const Joi = require("joi");
const pattern = /^[a-zA-Z0-9!@#$%&*^() ]{0,25000}$/
// KYC Setting schema
const createSupportValidation = Joi.object({
    name: Joi.string().required().label('Name').regex(pattern),
    email: Joi.string().required().label('Email'),
    country: Joi.string().required().label('Country'),
    subject: Joi.string().required().label('Subject'),
    message: Joi.string().required().label('Message'),
    attachments: Joi.array().label('Attachment'),
});

const replayValidation = Joi.object({
    message: Joi.string().required().label('Message').regex(pattern),
    attachments: Joi.array().label('Attachment'),
});
module.exports = {
    createSupportValidation,
    replayValidation    
};
