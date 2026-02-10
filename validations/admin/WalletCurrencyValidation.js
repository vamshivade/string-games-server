const Joi = require("joi");
// Permission schema
const WalletCurrencySchema = Joi.object({
    name: Joi.string().required().label('Name'),
    code: Joi.string().required().label('Code'),
    symbol: Joi.string().required().label('Symbol'),
    wallet_method_id: Joi.string().required().label('Wallet Method Id'),
    status: Joi.boolean().required().label('Status'),
    image: Joi.optional().label('Image'),
});
module.exports = {
    WalletCurrencySchema,
};

//  minimum: Joi.number().required().label('Minimum'),
// maximum: Joi.number().required().label('Maximum'),
// image: Joi.optional().label('Image'),