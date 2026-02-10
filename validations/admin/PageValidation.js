const Joi = require("joi");
// Page schema
const PageSchema = Joi.object({
    name: Joi.string().required().label('Name'),
    slug: Joi.string().required().label('slug'),
});
// Update Page schema
const updatePageSchema = Joi.object({
    secs: Joi.array().label('Section'),
});

module.exports = { PageSchema, updatePageSchema};
