const Joi = require("joi");
// Currency validation 
const currencySchema = Joi.object({
    name: Joi.string().required().label('Name'),
    symbol: Joi.string().required().label('Symbol'),
    code: Joi.string().required().label('code'),
    icon: Joi.string().required().label('Icon'),
});
module.exports = {
    currencySchema,
};
  