const mongoose = require("mongoose");
const DailyRewardSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    RewardPoints: { type: Number, default: null },
    Status:{
      type: String, default: "Pending"
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);
const Daily_Reward_History = mongoose.model(
  "Daily_Reward_History",
  DailyRewardSchema
);
module.exports = Daily_Reward_History;
