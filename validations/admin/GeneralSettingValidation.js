const Joi = require("joi");
// Gemeral Setting schema
const GeneralSettingSchema = Joi.object({
    site_name: Joi.string().required().label('site_name'),
    bot_name: Joi.string().required().label('bot_name'),
    currency_text: Joi.string().required().label('site_name'),
    currency_symbol: Joi.string().required().label('currency_symbol'),
    base_color: Joi.string().required().label('base_color'),
    register_bonus: Joi.number().required().label('register_bonus'),
    time_zone: Joi.string().required().label('Timezone'),
    referral_amount: Joi.number().required().label('Referral Amount'),
    referral_content: Joi.string().required().label('Referral Content'),
    feedback_email: Joi.string().required().label('Feedback Email'),
    is_bot_on: Joi.boolean().required().label('Bot On'),
    max_user_bot_number: Joi.number().required().label('Max User Bot On'),
    referral_user_number: Joi.number().required().label('Referral User Number'),
    referral_game_number: Joi.number().required().label('Referral Game Number'),
    maintenance_mode: Joi.boolean().required().label('Maintenance Mode'),
    admin_bonzi_wallet_id: Joi.string().optional().label('Admin Bonzi Wallet Id'),
});
//  Global setting schema
const GlobalSettingSchema = Joi.object({
    email_from: Joi.string().email().required().label('Email Sent From'),
    email_template: Joi.string().label('Email Template'),
    sms_from: Joi.required().label('SMS FROM'),
    sms_body: Joi.string().required().label('SMS Body'),
});
// email setting schema
const EmailSettingSchema = Joi.object({
    email_send_method: Joi.string().required().label('Email send method'),
    api_public_key: Joi.string().label('API Public Key'),
    api_secrect_key: Joi.string().label('API Secrect Key'),
    app_key: Joi.string().label('App Key'),
    host: Joi.string().label('Host'),
    port: Joi.number().label('port'),
    encryption: Joi.string().label('Encryption'),
    username: Joi.string().label('username'),
    password: Joi.string().label('password'),
});
// sms setting schema
const SMSSettingSchema = Joi.object({
    sms_send_method: Joi.string().required().label('SMS send method'),
    api_key: Joi.string().label('API Key'),
    api_secrect_key: Joi.string().label('API Secrect Key'),
    app_key: Joi.string().label('App Key'),
    host: Joi.string().label('Host'),
    port: Joi.number().label('port'),
    encryption: Joi.string().label('Encryption'),
    username: Joi.string().label('username'),
    password: Joi.string().label('password'),
    account_sid: Joi.string().label('Account SID'),
    auth_token: Joi.string().label('Auth Token'),
    from_number: Joi.number().label('From Number'),
    apiv2_Key: Joi.string().label('Apiv2 Key'),
    api_url: Joi.string().label('API URL'),
    headers: Joi.array().label('Headers'),
    body: Joi.array().label('Body'),
});
// email test schema
const EmailTestSchema = Joi.object({
    email: Joi.string().required().email().label('Email'),
});
module.exports = {
    GeneralSettingSchema,
    GlobalSettingSchema,
    EmailSettingSchema,
    SMSSettingSchema,
    EmailTestSchema
};