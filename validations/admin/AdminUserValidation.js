const Joi = require("joi");
const emailSchema = Joi.string()
  .email() // Disable top-level domains validation
  .custom((value, helpers) => {
    // Use a regular expression to check for special characters after '+'
    const regex = /(\+.*)@/;
    const match = value.match(regex);

    if (match) {
      return helpers.error("string.emailSpecialCharacters", { value });
    }

    return value;
  }, "Email validation with special characters")
  .messages({
    'string.emailSpecialCharacters': 'Please enter a valid email',
  })
  .required()
  .label("Email");
const passwordSchema = Joi.string()
  .required().label('Password')
const passwordConfirmSchema = Joi.any().valid(Joi.ref('password')).required()
  .label('Confirm Password')
  .messages({
    'any.only': 'Password and Confirm Password does not match!',
  });
// login schema
const loginSchema = Joi.object({
  username: Joi.required().label('Username'),
  password: Joi.required().label('Password'),
});
// signup schema
const signupSchema = Joi.object({
  name: Joi.string().trim().min(3).max(30).required().label('Name'),
  username: Joi.required().label('Username'),
  email: emailSchema,
  password: passwordSchema,
  confirm_password: passwordConfirmSchema,
});

const adminUserSchema = Joi.object({
  name: Joi.string().trim().min(3).max(30).required().label('Name'),
  username: Joi.required().label('Username'),
  role_id: Joi.required().label('role_id'),
  email: emailSchema,
  password: passwordSchema,
  confirm_password: passwordConfirmSchema,
  status: Joi.boolean().required().label('Status'),
});

const updateAdminUserSchema = Joi.object({
  name: Joi.string().trim().min(3).max(30).required().label('Name'),
  username: Joi.required().label('Username'),
  role_id: Joi.required().label('role_id'),
  email: emailSchema,
  status: Joi.boolean().required().label('Status'),
});
module.exports = {
  signupSchema,
  adminUserSchema,
  updateAdminUserSchema
};
