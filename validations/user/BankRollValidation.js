const Joi = require("joi");
const bankRollValidation = Joi.object({
    amount: Joi.number().required().label('Amount'),
    game_id: Joi.string().required().label('Game Id'),
    withdraw_hour: Joi.number().required().label('Withdraw Hour'),
    leverage: Joi.number().required().label('Leverage'),
});
module.exports = {
    bankRollValidation
};
