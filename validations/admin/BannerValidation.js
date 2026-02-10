const Joi = require("joi");
// Permission schema
const BannerSchema = Joi.object({
    name: Joi.string().required().label('Name'),
    description: Joi.string().label('Description'),
    url: Joi.string().label('Url'),
    image: Joi.optional().label('Image'),
    status: Joi.boolean().required().label('Status'),
});
module.exports = {
    BannerSchema,
};