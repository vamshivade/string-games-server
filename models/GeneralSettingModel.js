const mongoose = require("mongoose");

const GeneralSettingSchema = new mongoose.Schema(
  {
    bot_name: {
      type: String,
      default: null,
    },
    No_Of_Coins: {
      type: Number,
    },
    USDT_Value: {
      type: Number,
    },
    site_name: {
      type: String,
    },
    profile_note: {
      type: String,
      default: null,
    },
    adsreward_amount: {
      type: Number,
      default: null,
    },
    currency_text: {
      type: String,
      default: null,
    },
    currency_symbol: {
      type: String,
      default: true,
    },
    email_from: {
      type: String,
    },
    email_template: {
      type: String,
    },
    sms_body: {
      type: String,
    },
    sms_from: {
      type: String,
    },
    base_color: {
      type: String,
    },
    feedback_email: {
      type: String,
    },
    mail_config: {
      type: Object,
    },
    sms_config: {
      type: Object,
    },
    global_shortcodes: {
      type: String,
    },
    register_bonus: {
      type: String,
    },
    referral_amount: {
      type: Number,
    },
    referral_content: {
      type: String,
    },
    referral_user_number: {
      type: Number,
    },
    referral_game_number: {
      type: Number,
    },
    kyc_verify: {
      type: Boolean,
      default: false,
    },
    email_verify: {
      type: Boolean,
      default: false,
    },
    email_notification: {
      type: Boolean,
      default: false,
    },
    sms_verification: {
      type: Boolean,
      default: false,
    },
    sms_notification: {
      type: Boolean,
      default: false,
    },
    force_ssl: {
      type: Boolean,
      default: false,
    },
    maintenance_mode: {
      type: Boolean,
      default: false,
    },
    force_secure_password: {
      type: Boolean,
      default: false,
    },
    agree: {
      type: Boolean,
      default: false,
    },
    deposit_referral_bonus: {
      type: Boolean,
      default: false,
    },
    user_registration: {
      type: Boolean,
      default: false,
    },
    register_bonus_status: {
      type: Boolean,
      default: false,
    },
    active_template: {
      type: String,
    },
    system_info: {
      type: String,
    },
    logo: {
      type: String,
    },
    favicon: {
      type: String,
    },
    time_zone: {
      type: String,
    },
    last_cron: {
      type: Date,
    },
    is_bot_on: {
      type: Boolean,
      default: true,
    },
    min_user_bot_number: {
      type: Number,
      default: 0,
    },
    max_user_bot_number: {
      type: Number,
      default: 0,
    },
    min_bot_invest_amount: {
      type: Number,
      default: 0,
    },
    max_bot_invest_amount: {
      type: Number,
      default: 0,
    },
    min_bot_payout_multiplier: {
      type: Number,
      default: 0,
    },
    max_bot_payout_multiplier: {
      type: Number,
      default: 0,
    },
    min_bot_fifty_payout_multiplier: {
      type: Number,
      default: 0,
    },
    max_bot_fifty_payout_multiplier: {
      type: Number,
      default: 0,
    },
    language: {
      type: Boolean,
      default: true,
    },
    crash_game_live: {
      type: Boolean,
    },
    admin_wallet_id: {
      type: String,
    },
    admin_bonzi_wallet_id: {
      type: String,
    },
    wallet_live_type: {
      type: String,
    },
    wallet_setting_key: {
      type: String,
    },
    adtimelimit:{
        type:Number,
        default: 0
    },
    adcount:{
        type:Number,
        default: 0
    },
    Ad1Count:{
      type: Number,
      default: 0,
    },
    Ad2Count:{
      type: Number,
      default: 0,
    },
    Ad3Count:{
      type: Number,
      default: 0,
    },
    Ad4Count:{
      type: Number,
      default: 0,
    },
    Ad5Count:{
      type: Number,
      default: 0,
    }
  },
  {
    timestamps: true,
  }
);
// General Setting Schema
const GeneralSetting = mongoose.model("General_Setting", GeneralSettingSchema);
module.exports = GeneralSetting;
