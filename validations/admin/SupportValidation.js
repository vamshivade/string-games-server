const Joi = require("joi");
// KYC Setting schema
const createSupportValidation = Joi.object({
    subject: Joi.string().required().label('Subject'),
    body: Joi.string().required().label('Body'),
});

const replayValidation = Joi.object({
    message: Joi.string().required().label('Message'),
    attachments: Joi.array().label('Attachment'),
});
module.exports = {
    createSupportValidation,
    replayValidation
};
