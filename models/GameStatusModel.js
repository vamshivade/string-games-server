const mongoose = require("mongoose");

const GameStatusSchema = new mongoose.Schema(
  {
    game_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Game",
      required: [true, "Game Id must be required."],
      index: true,
    },
    count_total_play: {
      type: Number,
    },
    count_total_invest: {
      type: Number,
    },
  },
  {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
  }
);
const Game_Status = mongoose.model("Game_Status", GameStatusSchema);
module.exports = Game_Status;