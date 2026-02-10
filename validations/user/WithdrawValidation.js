const Joi = require("joi");
const withdrawValidation = Joi.object({
    amount: Joi.number().required().label('Amount'),
    withdraw_method: Joi.string().required().label('Withdraw Method'),
    payment_id: Joi.exist().label('Payment ID'),
});
module.exports = {
    withdrawValidation
};
