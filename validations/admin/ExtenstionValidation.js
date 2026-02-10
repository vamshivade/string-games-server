const Joi = require("joi");
// Extenstion schema
const createExtenstionSchema = Joi.object({
name: Joi.string().required().label('Name'),
});
module.exports = {
    createExtenstionSchema,
};
  