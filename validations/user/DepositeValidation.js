const Joi = require("joi");
const DepositValidation = Joi.object({
  amount: Joi.number().required().label("Amount"),
  gateway_method: Joi.string().optional().label("Gateway Method"),
  wallet_currency_id: Joi.string().required().label("Gateway Method"),
  wallet_id: Joi.optional().allow(null).label("Wallet Id"),
  transaction_signature: Joi.optional()
    .allow(null)
    .label("Transaction Signature"),
});
module.exports = {
  DepositValidation,
};
