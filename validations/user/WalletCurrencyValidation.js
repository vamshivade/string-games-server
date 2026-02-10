const Joi = require("joi");
// Permission schema
const WalletCurrencySchema = Joi.object({
    name: Joi.string().required().label('Name'),
    wallet_method_id: Joi.string().required().label('Wallet Method Id'),
    minimum: Joi.number().required().label('Minimum'),
    maximum: Joi.number().required().label('Maximum'),
    image: Joi.optional().label('Image'),
    status: Joi.boolean().required().label('Status'),
});
module.exports = {
    WalletCurrencySchema,
};