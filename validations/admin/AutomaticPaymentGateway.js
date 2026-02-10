const Joi = require("joi");
// payment gateway validation 
const paymentGatewaySchema = Joi.object({
    code: Joi.number().label('Code'),
    name: Joi.number().required().label('Name'),
    crypto: Joi.array().required().label('Crypto'),
    status: Joi.boolean().required().label('Status'),
    supported_currencies: Joi.array().required().label('Supported Currencies'),
    description: Joi.array().required().label('Description'),
});
const updateGatewaySchema = Joi.object({
    code: Joi.number().label('Code'),
    name: Joi.number().required().label('Name'),
    crypto: Joi.array().required().label('Crypto'),
    status: Joi.boolean().required().label('Status'),
    supported_currencies: Joi.array().required().label('Supported Currencies'),
    description: Joi.array().required().label('Description'),
});
module.exports = {
    paymentGatewaySchema,
    updateGatewaySchema,
};
  