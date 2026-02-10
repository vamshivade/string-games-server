const Joi = require("joi");
// Country validation 
const countrySchema = Joi.object({
    name: Joi.string().required().label('Name'),
    code: Joi.string().required().label('Code'),
    dial_code: Joi.string().required().label('Dial Code'),
});
module.exports = {
    countrySchema,
};
  