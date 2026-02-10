const Joi = require("joi");
// payment gateway validation 
const rejectStatusSchema = Joi.object({
    message: Joi.string().required().label('Message'),
});
const approveStatusSchema = Joi.object({
    message: Joi.string().required().label('Message'),
});
module.exports = {
    rejectStatusSchema,
    approveStatusSchema
};
  