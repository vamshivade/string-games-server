const DailyRewardplan = require('../../models/DailyRewardPlanModel');
const catchAsync = require('../../utils/CatchSync');
const User = require("../../models/UserModel");
const WalletCurrency = require('../../models/WalletCurrencyModel');
const DailyBonus =require('../../models/DailyRewardHistoryModel')


exports.getAllrewardplan = catchAsync(async (req, res, next) => {
  try {
    console.log(req.user._id);
    const startOfToday = new Date();

    startOfToday.setHours(0, 0, 0, 0); // Set to today's midnight

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999); // Set to tomorrow's midnight
    console.log(endOfToday, "endOfToday");
    const DailyBonusdata = await DailyBonus.findOne({
      user_id: req.user._id,
      createdAt: {
        $gte: startOfToday,
        $lte: endOfToday,
      },
    });

    if (!DailyBonusdata) {
      const walletCurrency = await WalletCurrency.findOne({
        code: { $eq: "USDT" },
      });
      if (!walletCurrency) {
        return res.status(404).json({
          status: "error",
          message: "Wallet Currency Not Found.",
        });
      }
      const dailyPlan =
        (
          await DailyRewardplan.findOne({
            wallet_currency_id: walletCurrency?._id,
          }).select("dailyrewards")
        )?.dailyrewards.filter((reward) => reward.Status === "Active") || [];

      if (!dailyPlan) {
        return res.status(404).json({
          status: "error",
          message: "DailyPlan Not Found.",
        });
      }
      console.log(dailyPlan, "dailyPlan");

      res.status(200).json({
        status: "success",
        data: dailyPlan,
        message: "Daily Reward Plan Retrived Successfully.",
      });
    }else{
      res.status(200).json({
        status: "success",
        message: "Reward claimed Today.",
      });
    }
    
  } catch (err) {
    console.error(err);
    res.status(500).json({
      status: "error",
      message: "Internal Server Error.",
    });
  }
});


