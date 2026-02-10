const mongoose = require("mongoose");

const GameLogSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User Id must be required."],
      index: true,
    },
    game_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Game",
      required: [true, "Game Id must be required."],
      index: true,
    },
    wallet_currency_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet_Currency",
      index: true,
    },
    BoosterActive:{
      type:String,
      default:"Inactive"
    },
    crash_game_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Crash_Game",
      index: true,
    },
    user_select: {
      type: String,
    },
    fifty_percent_payout_multiplier: {
      type: String,
      default: null,
    },
    result: {
      type: String,
    },
    fifty_percent_payout_result: {
      type: String,
    },
    series: {
      type: Number,
      default: 0,
    },
    multiply: {
      type: Number,
      default: 0,
    },
    invest: {
      type: Number,
    },
    win_amount: {
      type: Number,
      default: 0,
    },
    fifty_percent_win_amount: {
      type: Number,
      default: 0,
    },
    try: {
      type: Boolean,
      default: true,
      required: false,
    },
    is_bot_round: {
      type: Boolean,
      default: false,
    },
    win_status: {
      type: Boolean,
      default: false,
    },
    profit: {
      type: Number,
      default: 0,
    },
    data: {
      type: Object,
    },
    is_auto_cashout: {
      type: Boolean,
      default: false,
    },
    is_crash_auto_bet: {
      type: Boolean,
      default: false,
    },
    is_crash_game_running: {
      type: Boolean,
      default: false,
    },
    status: {
      type: Boolean,
      default: true,
      required: [true, "Status must be required."],
    },
    cashout_status: {
      type: Boolean,
      default: true,
      required: false,
    },
    is_dummy: {
      type: Boolean,
      default: false,
    },
    is_balance_update: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
  }
);
const GameLog = mongoose.model("Game_Log", GameLogSchema);
module.exports = GameLog;
