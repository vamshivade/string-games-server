const Joi = require("joi");
// KYC Setting schema
const ReferralSchema = Joi.object({
    level: Joi.array().required().label('Label'),
    percent: Joi.array().required().label('Type'),
});
module.exports = {
    ReferralSchema,
};