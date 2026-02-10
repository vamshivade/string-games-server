const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { addMinutes } = require("date-fns");

const UserSchema = new mongoose.Schema(
  {
    first_name: {
      type: String,
    },
    last_name: {
      type: String,
    },
    username: {
      type: String,
      default:null,
      index:true
    },
    chatId: {
      type: String,
    },
    email: {
      type: String,
    },
    country_code: {
      type: String,
    },
    mobile: {
      type: String,
    },
    country: {
      type: String,
    },
    referral_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    referral_code: {
      type: String,
    },
    balance: {
      type: Number,
      default: 0,
    },
    total_invest: {
      type: Number,
      default: 0,
    },
    password: {
      type: String,
      minlength: 8,
      select: false,
    },
    confirm_password: {
      type: String,
      validate: {
        validator: function (el) {
          return el === this.password;
        },
      },
      message: "Password not same as your current password",
    },
    image: {
      type: String,
      default: null,
    },
    cover_image: {
      type: String,
      default: null,
    },
    zip: {
      type: String,
    },
    address: {
      type: String,
    },
    city: {
      type: String,
    },
    state: {
      type: String,
    },
    country: {
      type: String,
    },
    status: {
      type: Boolean,
      default: true,
    },
    email_verify: {
      type: Boolean,
      default: false,
    },
    mobile_verify: {
      type: Boolean,
      default: false,
    },
    is_18yearsold: {
      type: Boolean,
      default: false,
    },
    receive_email_promos: {
      type: Boolean,
      default: false,
    },
    sms_verify: {
      type: Boolean,
      default: false,
    },
    ver_code: {
      type: String,
    },
    ver_code_send_at: {
      type: Date,
    },
    ts: {
      type: Boolean,
      default: false,
    },
    tv: {
      type: Boolean,
      default: false,
    },
    tsc: {
      type: String,
    },
    two_factor_token: {
      type: String,
    },
    kyc_data: {
      type: String,
    },
    kv: {
      type: Boolean,
      default: false,
    },
    profile_complete: {
      type: Boolean,
      default: false,
    },
    ban_reason: {
      type: String,
    },
    social_id: {
      type: String,
    },
    social_type: {
      type: String,
    },
    otp: {
      type: String,
    },
    mobile_otp: {
      type: String,
    },
    wallet_id: {
      type: String,
    },
    role: {
      type: "string",
      enum: ["admin", "user"],
      default: "user",
    },
    is_dummy: {
      type: Boolean,
      default: false,
    },
    last_login_date: {
      type: Date,
      timestamps: true,
    },
    same_day_login: {
      type: Boolean,
      default: false,
    },
    is_reward: {
      type: Boolean,
      default: true,
    },
    is_spin: {
      type: Boolean,
      default: false,
    },
    is_fix: {
      type: Boolean,
      default: false,
    },
    daily_reward_day: {
      type: Number,
      default: 1,
    },
    adsRewardEndtime: {
      type: Date,
      timestamps: true,
    },
    adsRewardEndtime2: {
      type: Date,
      timestamps: true,
    },
    adsRewardEndtime3: {
      type: Date,
      timestamps: true,
    },
    adsRewardEndtime4: {
      type: Date,
      timestamps: true,
    },
    adsRewardEndtime5: {
      type: Date,
      timestamps: true,
    },
    BoosterEndTime: {
      type: Date,
      timestamps: true,
    },
    reward_next_date: {
      type: String,
    },
    daily_challenges: {
      type: Number,
      default: 1,
    },
    daily_challenges_status: {
      type: Boolean,
      default: false,
    },
    weekly_challenges_start_date: {
      type: String,
    },
    weekly_challenges_end_date: {
      type: String,
    },
    weekly_challenges: {
      type: Number,
      default: 1,
    },
    weekly_challenges_status: {
      type: Boolean,
      default: false,
    },
    daily_spin_time: {
      type: Date,
      timestamps: true,
    },
    after_24h_spin_time: {
      type: Date,
      timestamps: true,
    },
    daily_spin_date: {
      type: String,
    },
    bonzi_daily_spin_time: {
      type: Date,
      timestamps: true,
    },
    after_24h_bonzi_spin_time: {
      type: Date,
      timestamps: true,
    },
    bonzi_daily_spin_date: {
      type: String,
    },
    is_auto_bet_crash: {
      type: Boolean,
      default: false,
    },
    is_cash_out: {
      type: Boolean,
      default: false,
    },
    number_of_bet_crash: {
      type: Number,
      default: 0,
    },
    total_number_of_bet_crash: {
      type: Number,
      default: 0,
    },
    resetToken: {
      type: String,
      required: false,
    },
    ban_user_date: {
      type: Date,
      timestamps: true,
    },
    is_send_mail: {
      type: Boolean,
      default: false,
    },
    is_admin_verify: {
      type: Boolean,
      default: false,
    },
    is_admin_verify_date: {
      type: Date,
      timestamps: true,
    },
    is_front_site: {
      type: Boolean,
      default: false,
    },
    ip_address: {
      type: String,
    },
    is_check_balance: {
      type: Boolean,
      default: false,
    },
    WalletAddress: {
      type: String,
      default: null,
    },
    response: {
      type: Object,
    },
    verifiedOtpExpired: Date,
    verifiedMobileOtpExpired: Date,
    passwordChangedAt: Date,
    passwordResetToken: String,
    passwordResetExpires: Date,
  },
  {
    id: false,
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
  }
);

UserSchema.pre("/^find/", async function (next) {
  //  this point current queryStr
  this.find({ status: { $ne: false } });
  next();
});

UserSchema.pre("save", async function (next) {
  // only run this function if password was actually changed
  if (this.password !== null) {
    if (!this.isModified("password")) return next();
    //Hash the password with cost of 12
    this.password = await bcrypt.hash(this.password, 12);
    this.confirm_password = undefined;
    //Delete passwordConfirm field
    this.passwordChangedAt = Date.now() - 1000;
    next();
  }
  next();
});

/* Check Candidate Password */
UserSchema.methods.correctPassword = async function (
  candidatePassword,
  UserPassword
) {
  return await bcrypt.compare(candidatePassword, UserPassword);
};

/* change password after */
UserSchema.methods.changedPasswordAfter = async function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimeStamp = parseInt(
      this.passwordChangedAt.getTime() / 1000,
      10
    );

    return changedTimeStamp < JWTTimestamp;
  }
  return false;
};
UserSchema.methods.createPasswordResetToken = async function () {
  // generate and Hash Password    Token
  const resetToken = crypto.randomBytes(32).toString("hex");
  // Hash token and set to reset password token field
  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  // Set Expire
  this.passwordResetExpires = addMinutes(new Date(), 5);

  return resetToken;
};
const User = mongoose.model("User", UserSchema);

module.exports = User;
