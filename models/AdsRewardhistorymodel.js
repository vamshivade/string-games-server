const mongoose = require("mongoose");

const AdsRewardHistoryschema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    Adtype:{
      type: String,
      index: true,
    },
    Ad_Id: {
      type: mongoose.Schema.Types.ObjectId,
      index: true,
    },
    NextAd_Time: {
      type: Date
    },
    Rewardpoints: {
      type: Number,
      default: 0,
    },
  
  },
  {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
  }
);
const AdsrewardHistory = mongoose.model(
  "Ads_Reward History",
  AdsRewardHistoryschema
);
module.exports = AdsrewardHistory;
