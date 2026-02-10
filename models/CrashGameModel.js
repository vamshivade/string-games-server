const mongoose = require("mongoose");
const CrashGame = new mongoose.Schema({
  round_number: {
    type: Number,
    default: 1
  },
  previous_crash: {
    type: Number,
  },
  hash: {
    type: String,
  },
  salt: {
    type: String,
  },
  is_betting_phase: {
    type: Boolean,
    default: false
  },
  is_game_phase: {
    type: Boolean,
    default: false
  },
  status: {
    type: Boolean,
    default: false
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

module.exports = mongoose.model("Crash_Game", CrashGame);
