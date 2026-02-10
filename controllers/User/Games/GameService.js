const Game = require("../../../models/GameModel");
const GameLog = require("../../../models/GameLogModel");
const User = require("../../../models/UserModel");
const GeneralSetting = require("../../../models/GeneralSettingModel");
const ReferralHistroy = require("../../../models/ReferralHistroy");
const Wallet = require("../../../models/Wallet");
const WalletCurrency = require("../../../models/WalletCurrencyModel");

const Common = require("../../../common/common");
const ApiFeartureAggerate = require("../../../utils/ApiFeartureAggerate");
const Helper = require("../../../utils/Helper");
const { startOfDay, endOfDay } = require("date-fns");
const WIN = true;
const LOSS = false;


// gamer result
exports.endGameResult = async (logginUser, games, gameStatus, gameResult) => {
  const winGameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: logginUser._id,
    result: null,
  });
  const user = await User.findById(logginUser._id);
  const wallet = await Wallet.findOne({
    user_id: user._id,
    status: Common.ACTIVE,
  });
  // const bankRoll = await BankRoll.findOne({ game_id: games._id });
  if (gameStatus == WIN) {
    let winAmount = 0;
    if (games.invest_back == true) {
      winAmount = winGameLog.invest + (winGameLog.invest * games.win) / 100;
    } else {
      winAmount = (winGameLog.invest * games.win) / 100;
    }
    const userBalance = wallet.balance + winAmount;
    await wallet.updateOne({
      balance: userBalance.toFixed(2),
    });
  
    await winGameLog.updateOne({
      $set: {
        win_amount: winAmount,
        result: gameResult,
        win_status: WIN,
        status: true,
      },
    });
  } else {
    

    await winGameLog.updateOne({
      $set: {
        win_amount: 0,
        result: gameResult,
        win_status: LOSS,
        status: true,
      },
    });
  }
  const latestWallet = await Wallet.findOne({
    user_id: user._id,
    status: Common.ACTIVE,
  });

  return latestWallet.balance.toFixed(2);
};

// create Referral History
exports.createReferralHistroy = async (loggedUser) => {
  const user = await User.findById(loggedUser._id);
  const generalSetting = await GeneralSetting.findOne();
  const referralUser = await User.findById(user.referral_by);
  if (referralUser) {
    const walletCurrency = await WalletCurrency.findOne({ code: "USDT" });
    const wallet = await Wallet.findOne({
      user_id: referralUser._id,
      wallet_currency_id: walletCurrency?._id,
    });
    const referralHistories = await ReferralHistroy.find({
      user_id: referralUser._id,
    });
    const gameLog = await GameLog.find({
      user_id: user._id,
      wallet_currency_id: walletCurrency?._id,
      invest: { $gte: 1 },
      // result: {$ne: null},
    });
    const checkReferralHistory = await ReferralHistroy.findOne({
      refer_id: user._id,
    });
    if (!checkReferralHistory) {
      if (generalSetting.referral_game_number === gameLog.length) {
        let referralUserBalance =
          wallet.balance + generalSetting.referral_amount;

        const walletBalance = await wallet.updateOne({
          balance: referralUserBalance,
        });
    

        await ReferralHistroy.create({
          user_id: referralUser._id,
          wallet_currency_id: walletCurrency?._id,
          refer_id: user._id,
          amount: generalSetting.referral_amount,
        });

        
     
      }
    }
  }
};

//  get transaction number
exports.getTrx = () => {
  let characters = "ABCDEFGHJKMNOPQRSTUVWXYZ123456789";
  let charactersLength = characters.length;
  let randomString = "";
  for (let i = 0; i < 10; i++) {
    randomString += characters.charAt(
      Math.floor(Math.random() * charactersLength)
    );
  }
  return randomString;
};
// game result
exports.frontGameResults = async (data) => {
  const { game_id, search, limit, page } = data;

  const games = await Game.findById(game_id);
  const condition = [
    {
      $lookup: {
        from: "users",
        localField: "user_id",
        foreignField: "_id",
        as: "user_id",
        pipeline: [
          {
            $project: {
              first_name: 1,
              last_name: 1,
              email: 1,
              username: 1,
              balance: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: "games",
        localField: "game_id",
        foreignField: "_id",
        as: "game_id",
        pipeline: [
          {
            $project: {
              _id: 1,
              name: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: "wallet_currencies",
        localField: "wallet_currency_id",
        foreignField: "_id",
        as: "wallet_currency_id",
        pipeline: [
          {
            $project: {
              _id: 1,
              wallet_method_id: 1,
              code: 1,
              symbol: 1,
              status: 1,
            },
          },
        ],
      },
    },
    {
      $match: {
        "game_id._id": games._id,
        result: {
          $ne: null,
        },
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
  ];
  if (search) {
    condition.push({
      $match: {
        $or: [
          {
            "user_id.first_name": {
              $regex: search,
              $options: "i",
            },
          },
          {
            "user_id.email": {
              $regex: search,
              $options: "i",
            },
          },
          {
            "user_id.username": {
              $regex: search,
              $options: "i",
            },
          },
          {
            "game_id.name": {
              $regex: search,
              $options: "i",
            },
          },
        ],
      },
    });
  }

  const gameLogs = await GameLog.aggregate(
    new ApiFeartureAggerate(condition, data).aggregate()
  );
  if (!gameLogs) {
    return {
      status: "fail",
      message: "Game Log not found.",
    };
  }

  const gameLogTotal = await GameLog.aggregate(
    new ApiFeartureAggerate(condition, data).totalAggregate()
  );
  // game result api
  return {
    status: "success",
    result: gameLogs.length,
    totalRecord: gameLogTotal.length,
    data: gameLogs,
    message: "Game Log results retrieved Successfully",
  };
};

// top10GameResults (login user & one game & pagination)
exports.top10GameResults = async (data) => {
  try {
    const { user_id, game_id } = data;
    const game = await Game.findById(game_id);
    const loggedUser = await User.findById(user_id);
    if (!game || !loggedUser) {
      return {
        status: "error",
        message: "Game or user not found",
      };
    }
    // Find the game by ID
    const gameLog = await GameLog.findOne({
      game_id: game?._id,
      user_id: loggedUser?._id,
      result: { $ne: null },
    })
      .sort({ createdAt: -1 })
      .populate([
        {
          path: "user_id",
          select: {
            _id: 1,
            email: 1,
            username: 1,
            is_dummy: 1,
          },
        },
        {
          path: "game_id",
          select: {
            name: 1,
          },
        },
        {
          path: "wallet_currency_id",
          select: {
            code: 1,
            image: 1,
          },
        },
      ]);

    return {
      status: "success",
      data: gameLog,
      message: "Game result retrieved Successfully",
    };
  } catch (error) {
    return {
      status: "error",
      message: "An error occurred while retrieving game logs",
      error: error.message,
    };
  }
};




exports.latestGameLog = async (data) => {
  const { user_id, game_id } = data;
  const games = await Game.findById(game_id);
  const user = await User.findById(user_id);

  if (games == null) {
    return {
      status: "success",
      message: "Game not found.",
    };
  }

  if (user == null) {
    return {
      status: "success",
      message: "User not found.",
    };
  }

  const gameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: user._id,
  }).sort({ createdAt: -1 });

  if (gameLog == null) {
    return {
      status: "success",
      message: "Game Log not found.",
    };
  }

  // Include "id" inside the "data" object
  const response = {
    status: "success",
    data: {
      ...gameLog.toObject(), // Include all properties from gameLog
      id: gameLog._id, // Include _id separately as "id" within the "data" object
    },
    message: "Latest Game Log Retrieved Successfully.",
  };
  return response;
};

// recentGamelogResult
exports.recentGamelogResult = async (data) => {
  const { game_id, user_id } = data;

  const games = await Game.findById(game_id);
  const user = await User.findById(user_id);
  const condition = [
    {
      $lookup: {
        from: "users",
        localField: "user_id",
        foreignField: "_id",
        as: "user_id",
        pipeline: [
          {
            $project: {
              first_name: 1,
              last_name: 1,
              email: 1,
              username: 1,
              balance: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: "games",
        localField: "game_id",
        foreignField: "_id",
        as: "game_id",
        pipeline: [
          {
            $project: {
              _id: 1,
              name: 1,
            },
          },
        ],
      },
    },
    {
      $match: {
        "game_id._id": games?._id,
        "user_id._id": user?._id,
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
    {
      $limit: 5,
    },
  ];

  const gameLogs = await GameLog.aggregate(
    new ApiFeartureAggerate(condition, data).aggregate()
  );
  if (!gameLogs) {
    return {
      status: "fail",
      message: "Game Log not found.",
    };
  }

  const gameLogTotal = await GameLog.aggregate(
    new ApiFeartureAggerate(condition, data).totalAggregate()
  );
  // game result api
  return {
    status: "success",
    result: gameLogs.length,
    totalRecord: gameLogTotal.length,
    data: gameLogs,
    user_id: user?._id,
    message: "Game Log results retrieved Successfully",
  };
};

// exports.top10AllGameResults = async (data) => {
//   const { page } = data;

//   const gameLogs = await GameLog.aggregate([
//       {
//           $lookup: {
//               from: "users",
//               localField: "user_id",
//               foreignField: "_id",
//               as: "user_id",
//               pipeline: [{
//                   $project: {
//                       first_name: 1,
//                       last_name: 1,
//                       email: 1,
//                       username: 1,
//                       balance: 1,
//                   }
//               }]
//           }
//       },
//       {
//           $lookup: {
//               from: "games",
//               localField: "game_id",
//               foreignField: "_id",
//               as: "game_id",
//               pipeline: [{
//                   $project: {
//                       _id: 1,
//                       name: 1,
//                   }
//               }]
//           }
//       },
//       {
//           $lookup: {
//               from: "wallet_currencies",
//               localField: "wallet_currency_id",
//               foreignField: "_id",
//               as: "wallet_currency_id",
//               pipeline: [{
//                   $project: {
//                       _id: 1,
//                       wallet_method_id: 1,
//                       code: 1,
//                       symbol: 1,
//                       status: 1,
//                   }
//               }]
//           }
//       },
//       {
//           $match: {
//               "result": {
//                   $ne: null
//               }
//           }
//       },
//       {
//           $sort: {
//               'createdAt': -1
//           }
//       },
//       // {
//       //     $limit: 10
//       // }
//   ])
//   return {
//       status: 'success',
//       result: gameLogs.length,
//       data: gameLogs,
//       message: "Game Log results retrieved Successfully",
//   };
// }

exports.top10AllGameResults = async (data) => {
  const { page } = data;

  const condition = [
    {
      $lookup: {
        from: "users",
        localField: "user_id",
        foreignField: "_id",
        as: "user_id",
        pipeline: [
          {
            $project: {
              first_name: 1,
              last_name: 1,
              email: 1,
              username: 1,
              balance: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: "games",
        localField: "game_id",
        foreignField: "_id",
        as: "game_id",
        pipeline: [
          {
            $project: {
              _id: 1,
              name: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: "wallet_currencies",
        localField: "wallet_currency_id",
        foreignField: "_id",
        as: "wallet_currency_id",
        pipeline: [
          {
            $project: {
              _id: 1,
              wallet_method_id: 1,
              code: 1,
              symbol: 1,
              status: 1,
            },
          },
        ],
      },
    },
    {
      $match: {
        result: {
          $ne: null,
        },
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
    // {
    //   $limit: 10, // Add this stage to limit to 10 records
    // },
  ];

  const features = await GameLog.aggregate(
    new ApiFeartureAggerate(condition, data).aggregate()
  );
  const total_record = await GameLog.aggregate(
    new ApiFeartureAggerate(condition, data).totalAggregate()
  );

  return {
    status: "success",
    total_record: total_record.length,
    result: features.length,
    data: features,
    message: "Game Log results retrieved Successfully",
  };
};

