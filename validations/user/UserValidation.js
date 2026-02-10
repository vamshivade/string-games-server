// const Joi = require("joi");
// const pattern = /^[a-zA-Z0-9!@#$%&*^() ]{0,25000}$/;
// // only allow A to Z character
// const alphabetic = /^[a-zA-Z]+$/;
// // const emailSchema = Joi.string()
// //   .email() // Disable top-level domains validation
// // .custom((value, helpers) => {
// //   // Use a regular expression to check for special characters after '+'
// //   const regex = /(\+.*)@/;
// //   const match = value.match(regex);
// //   if (match) {
// //     return helpers.error("string.emailSpecialCharacters", { value });
// //   }
// //   return value;
// // }, "Email validation with special characters")
// // .messages({
// //   'string.emailSpecialCharacters': 'Please enter a valid email',
// // })
// // .required()
// // .label("chatId");
// // ({
// //   // minDomainSegments: 1,
// //   // tlds: { allow: [] },
// // })
// const passwordSchema = Joi.string().min(6).max(15).required().label("Password");
// // const passwordConfirmSchema = Joi.any()

// // .valid(Joi.ref("password"))
// // .required()
// // .label("Confirm Password")
// // .messages({
// //   "any.only": "Password and Confirm Password does not match!",
// // });
// // login schema
// // const loginSchema = Joi.object({
// //   username: Joi.string().required().label("Username or Email"),
// //   password: Joi.required().label("Password"),
// // });
// // name: Joi.string().trim().min(3).max(30).required().label('Name'),
// // signup schema
// // mobile: Joi.number().min(9).required().label('Mobile'),
// // country_code: Joi.number().required().label('Country Code'),
// const signupSchema = Joi.object({
//   chatId: Joi.string().required().label("chatId"),
//   // chatId: emailSchema,
//   // country: Joi.string().required().label("Country"),
//   // referral_code: Joi.string().optional().label("Referral Code"),
//   // password: passwordSchema,
//   // confirm_password: passwordConfirmSchema,
//   // is_18yearsold: Joi.optional().label("Is 18YearsOld"),
//   // receive_email_promos: Joi.optional().label("Receive Eemail Promos"),
// });
// const newPasswordSchema = Joi.string()
//   .min(6)
//   .max(15)
//   .pattern(/^(?=.*[a-z])(?=.*[0-9])(?=.*[@#$%^&+=!]).*$/)
//   .required()
//   .label("New Password")
//   .messages({
//     "string.pattern.base":
//       "The New Password must contain at least lowercase letter, one number, and one special character.",
//   });
// const newPasswordConfirmSchema = Joi.string()
//   .valid(Joi.ref("new_password"))
//   .min(6)
//   .max(15)
//   .pattern(/^(?=.*[a-z])(?=.*[0-9])(?=.*[@#$%^&+=!]).*$/)
//   .required()
//   .label("Confirm Password")
//   .messages({
//     "string.pattern.base":
//       "The Confirm Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.",
//     "any.only": "The Password confirmation does not match.",
//   });
// // signup schema
// const updatePasswordSchema = Joi.object({
//   old_password: Joi.string().required().label("Old Password"),
//   new_password: newPasswordSchema,
//   confirm_password: newPasswordConfirmSchema,
// });

// const resetPasswordSchema = Joi.object({
//   password: Joi.string()
//     .pattern(new RegExp(/^(?=.*[a-z])(?=.*\d)(?=.*[^\w\s]).+$/))
//     .required()
//     .messages({
//       "any.required": "Password is required",
//       "string.pattern.base":
//         "Password must contain at least 8 characters,one lowercase, one number, and one special character",
//     }),
//   confirm_password: Joi.string()
//     .required()
//     .valid(Joi.ref("password"))
//     .label("Confirm Password")
//     .messages({
//       "any.required": "Confirm Password is required",
//       "any.only": "Password and Confirm password are not Same",
//     }),
// });
// // user update schema
// const userUpdateSchema = Joi.object({
//   // first_name: Joi.string()
//   //   .optional()
//   //   .min(10)
//   //   .max(20)
//   //   .label("First Name")
//   //   .regex(alphabetic),
//   // last_name: Joi.string()
//   //   .optional()
//   //   .min(10)
//   //   .max(20)
//   //   .label("Last Name")
//   //   .regex(alphabetic),
//   chatId: Joi.string().optional().label("chatId"),
//   // country_code: Joi.string().optional().label('Country Code'),
//   // mobile: Joi.number().optional().label('Mobile'),
//   // address: Joi.string().label('Address').optional(),
//   // state: Joi.string().label('State').optional(),
//   // zip: Joi.string().label('zip').optional(),
//   // city: Joi.string().label('city').optional(),
//   // country: Joi.string().label('Country').optional(),
// });
// // email: emailSchema,
// // country_code: Joi.string().required().label('Country Code'),
// // mobile: Joi.number().required().label('Mobile'),
// // address: Joi.string().label('Address'),
// // state: Joi.string().label('State'),
// // zip: Joi.number().label('zip'),
// // city: Joi.string().label('city'),
// // country: Joi.string().label('Country'),
// module.exports = {
//   signupSchema,
//   loginSchema,
//   userUpdateSchema,
//   updatePasswordSchema,
//   resetPasswordSchema,
// };
