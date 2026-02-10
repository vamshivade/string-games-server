const Joi = require("joi");
// payment gateway validation 
const createManualGatewaySchema = Joi.object({
    name: Joi.string().required().label('Gateway Name'),
    wallet_method: Joi.string().required().label('Wallet Method'),
    currency: Joi.string().required().label('Currency'),
    min_amount: Joi.string().optional().allow('').label('Min Amount'),
    max_amount: Joi.string().optional().allow('').label('Max Amount'),
    percent_charge: Joi.string().optional().allow('').label('Percent Charge'),
    fixed_charge: Joi.string().optional().allow('').label('Fixed Charge'),
    deposite_instruction: Joi.string().optional().allow('').label('Deposite Instruction'),
});
const updateManualGatewaySchema = Joi.object({
    name: Joi.string().required().label('Gateway Name'),
    wallet_method: Joi.string().required().label('Wallet Method'),
    currency: Joi.string().required().label('Currency'),
    min_amount: Joi.string().optional().allow('').label('Min Amount'),
    max_amount: Joi.string().optional().allow('').label('Max Amount'),
    percent_charge: Joi.string().optional().allow('').label('Percent Charge'),
    fixed_charge: Joi.string().optional().allow('').label('Fixed Charge'),
    deposite_instruction: Joi.string().optional().allow('').label('Deposite Instruction'),
});
module.exports = {
    createManualGatewaySchema,
    updateManualGatewaySchema,
};
