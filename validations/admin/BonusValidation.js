const Joi = require("joi");
// Permission schema
const BonusSchema = Joi.object({
  name: Joi.string().required().label("Name"),
  bonus: Joi.string().required().label("Bonus"),
  minimum_deposit: Joi.string().required().label("Minimum Deposit"),
  up_to: Joi.string().required().label("Up to"),
  showOrder: Joi.number().optional().label("Show Order"),
  status: Joi.boolean().required().label("Status"),
});
module.exports = {
  BonusSchema,
};
