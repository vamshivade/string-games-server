const Joi = require("joi");
// Bank Roll schema
const BankRollSchema = Joi.object({
    amount: Joi.number().required().label('Amount'),
    invest_percentage: Joi.number().required().label('Invest Percentage'),
    // wallet_currency_id: Joi.string().required().label("Wallet Currency"),
    dilution_fee: Joi.number().required().label('Dilution Fee'),
    leverage: Joi.array().required().label('Leverage'),
    withdraw_hours: Joi.array().required().label('Withdraw Hours'),
});
module.exports = {
    BankRollSchema,
};