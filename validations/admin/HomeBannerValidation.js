const Joi = require("joi");
// Permission schema
const HomeBannerSchema = Joi.object({
    name: Joi.string().required().label('Name'),
    description: Joi.string().label('Description'),
    image: Joi.optional().label('Image'),
    status: Joi.boolean().required().label('Status'),
});
module.exports = {
    HomeBannerSchema,
};