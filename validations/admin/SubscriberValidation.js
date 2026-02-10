const Joi = require("joi");
// KYC Setting schema
const createSubsciberValidation = Joi.object({
    subject: Joi.string().required().label('Subject'),
    body: Joi.string().required().label('Body'),
});
module.exports = {
    createSubsciberValidation,
};
