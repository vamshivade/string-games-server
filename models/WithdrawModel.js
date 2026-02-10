const mongoose = require("mongoose");

const WithdrawSchema = new mongoose.Schema(
  {
    method_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Withdraw_Method",
      index: true,
    },
    wallet_currency_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet_Currency",
      index: true,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    wallet_id: {
      type: String,
    },
    amount: {
      type: Number,
      default: 0,
    },
    USDT_Amount: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
    },
    rate: {
      type: Number,
      default: 0,
    },
    charge: {
      type: Number,
      default: 0,
    },
    trx: {
      type: String,
    },
    final_amount: {
      type: Number,
      default: 0,
    },
    after_charge: {
      type: Number,
      default: 0,
    },
    withdraw_information: {
      type: Object,
    },
    status: {
      type: Number,
      default: 2,
    },
    admin_feedback: {
      type: String,
    },
  },
  {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
  }
);
const Withdraw = mongoose.model("Withdraw", WithdrawSchema);
module.exports = Withdraw;
