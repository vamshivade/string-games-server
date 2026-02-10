const Joi = require("joi");
// Role schema
const RoleSchema = Joi.object({
    name: Joi.string().required().label('Name'),
    status: Joi.boolean().required().label('Status'),
});
// Role Access schema
const RoleAccessSchema = Joi.object({
    accesses: Joi.array().required().label('Access')
});
module.exports = {
    RoleSchema,
    RoleAccessSchema,
};