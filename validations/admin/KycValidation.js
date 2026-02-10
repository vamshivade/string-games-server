const Joi = require("joi");
// KYC Setting schema
const KycSchema = Joi.object({
    label: Joi.string().required().label('Label'),
    type: Joi.string().required().label('Type'),
    is_required: Joi.string().required().label('Is Required'),
    options: Joi.array().label('Option'),
    extensions: Joi.array().label('Extenstion'),
});
module.exports = {
    KycSchema,
};