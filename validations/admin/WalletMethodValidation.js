const Joi = require("joi");
// Extenstion schema
const createWalletMethodSchema = Joi.object({
name: Joi.string().required().label('Name'),
type: Joi.string().required().label('Type'),
status : Joi.boolean().required().label('Status'),
});
module.exports = {
    createWalletMethodSchema,
};
  