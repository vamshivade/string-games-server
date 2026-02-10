const Joi = require("joi");
// Permission schema
const PermissionSchema = Joi.object({
    name: Joi.string().required().label('Name'),
    status: Joi.boolean().required().label('Status'),
});
module.exports = {
    PermissionSchema,
};