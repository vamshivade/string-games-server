const Joi = require("joi");
// payment gateway validation 
const playGameSchema = Joi.object({
    invest_amount: Joi.number().label('Invest Amount'),
    user_game_select: Joi.string().required().label('Game Select'),
});

const playHighLowGameSchema = Joi.object({
    invest_amount: Joi.number().label('Invest Amount'),
    first_random_number: Joi.number().label('First Random Amount'),
    user_game_select: Joi.string().required().label('Game Select'),
});

const playLimboGameSchema = Joi.object({
    invest_amount: Joi.number().required().label('Invest Amount'),
    game_result_number: Joi.number().required().label('Game Result Number'),
});


const playExstingMineGameSchema = Joi.object({
    user_game_select: Joi.object().required().label('Game Select'),
});

module.exports = {
    playGameSchema,
    playHighLowGameSchema,
    playExstingMineGameSchema,
    playLimboGameSchema
};
  