const Joi = require("joi");
// Extenstion schema
const createWalletMethodSchema = Joi.object({
name: Joi.string().required().label('Name'),
status : Joi.boolean().required().label('Status'),
});
module.exports = {
    createWalletMethodSchema,
};
  