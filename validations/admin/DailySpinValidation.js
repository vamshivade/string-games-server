const Joi = require("joi");

const createDailySpinSchema = Joi.object({
    spin_array: Joi.array().required().label('Spin Array'),
    daily_spin_limit: Joi.number().required().label('Daily Spin Limit'),
    status: Joi.boolean().required().label('Status'),
});

module.exports = {
    createDailySpinSchema
}