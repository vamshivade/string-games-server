const mongoose = require("mongoose");

  const DailyRewardplanSchema = new mongoose.Schema( 
    { 
      wallet_currency_id: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Wallet_Currency", 
        index: true, 
      }, 
      minimum_amount: { 
        type: Number, 
        default: null, 
      }, 
      dailyrewards  : { 
        type: Object, 
      }, 
      Status: { 
        type: String, 
        default: "Active", 
      }, 
    }, 
    { 
      timestamps: true, 
      toJSON: { virtual: true }, 
      toObject: { virtual: true }, 
    } 
  );


const DailyRewardplan = mongoose.model(
  "daily_reward_plan",
  DailyRewardplanSchema
);
module.exports = DailyRewardplan;
