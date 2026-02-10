const Joi = require("joi");
// KYC Setting schema
const createWithdrawValidation = Joi.object({
    name: Joi.string().required().label('Name'),
    wallet_method: Joi.string().required().label('Wallet Method'),
    currency: Joi.string().required().label('Currency'),
    min_limit: Joi.number().optional().allow('').label('Min Limit'),
    max_limit: Joi.number().optional().allow('').label('Max Limit'),
    fixed_charge: Joi.number().optional().allow('').label('Fixed Charge'),
    percent_charge: Joi.number().optional().allow('').label('Percent Charge'),
    data: Joi.optional().allow('').label('Data'),
    description: Joi.optional().allow('').label('Description'),
});
const statusWithdrawValidation = Joi.object({
    status: Joi.boolean().required().label('Status'),
});
module.exports = {
    createWithdrawValidation,
    statusWithdrawValidation
};
