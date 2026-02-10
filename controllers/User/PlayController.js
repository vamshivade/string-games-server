const Game = require("../../models/GameModel");
const catchAsync = require("../../utils/CatchSync");
const GameLog = require("../../models/GameLogModel");
const GameStatus = require("../../models/GameStatusModel");
const User = require("../../models/UserModel");
const Wallet = require("../../models/Wallet");
const WalletCurrencyModel = require("../../models/WalletCurrencyModel");
const Common = require("../../common/common");
const AppError = require("../../utils/ApiError");
const APIFeatures = require("./../../utils/ApiFeature");
const { encrypt, decrypt } = require("../../common/commonFunctions");
const CrashGameModel = require("../../models/CrashGameModel");



exports.getAllGames = catchAsync(async (req, res, next) => {
  let games;
  if (req.user === null) {
    games = new APIFeatures(
      Game.find({ status: true }),
      req.query
    ).searchGame();
    games = await games.query;
  } else {
    const conditions = [
      { status: true },
      ...(req.query.search
        ? [
            {
              $or: [
                { name: { $regex: req.query.search, $options: "i" } },
                { alias: { $regex: req.query.search, $options: "i" } },
              ],
            },
          ]
        : []),
    ];

    const gamesData = await Game.find({ $and: conditions });
    games = await Promise.all(
      gamesData?.map(async (game) => {
        
        return {
          ...game._doc
        };
      })
    );
  }
  res.status(200).json({
    status: "success",
    result: games.length,
    data: games,
    message: "All Game retrieved Successfully",
  });
});



exports.getGameData = catchAsync(async (req, res, next) => {
  const gameData = await Game.findById(req.params.id);
  // console.log(gameData, "gameData");

  if (!gameData) {
    return res.status(404).json({
      status: "fail",
      message: "Game not found.",
    });
  }

  if (req.user === null) {
    // Handle the case when there is no user logged in
    const gameLog = await GameLog.findOne({
      game_id: gameData._id,
    });
    const gameStatus = await GameStatus.findOne({ game_id: gameData._id });
    const gameArray = {
      ...gameData._doc,
      latest_game_log: gameLog?._id || null,
      total_game_play_count: gameStatus?.count_total_play,
      game_total_invest: gameStatus?.count_total_invest,
    };

    return res.status(200).json({
      status: "success",
      data: gameArray,
      message: "Game retrieved Successfully",
    });
  } else {
    // Handle the case when a user is logged in
    const user = req.user;
   
    const nDate = new Date().toLocaleString("en-US", {
      timeZone: "UTC",
    });

    const wallet = await Wallet.findOne({
      user_id: user._id,
      status: Common.ACTIVE,
    });

    const walletCurrency = await WalletCurrencyModel.findById(
      wallet.wallet_currency_id
    );

    const gameLog = await GameLog.findOne({
      user_id: user._id,
      game_id: gameData._id,
    });
    const usergameLogcount = await GameLog.countDocuments({
      user_id: user._id,
    });
    const gameStatus = await GameStatus.findOne({ game_id: gameData._id });
    const gameArray = {
      ...gameData._doc,
      user: user,
      UserGameLogCount:usergameLogcount,
      latest_game_log: gameLog?._id || null,
      wallet_balance: wallet?.balance || 0,
      currency_code: walletCurrency?.code || "$",
      UTC_Time: nDate,
      total_game_play_count: gameStatus?.count_total_play,
      game_total_invest: gameStatus?.count_total_invest,
    };
    console.log(gameArray, "gameArray");

    return res.status(200).json({
      status: "success",
      data: gameArray,
      message: "Game retrieved Successfully",
    });
  }
});

// high low Games Data
exports.highLowData = catchAsync(async (req, res, next) => {
  const gameData = await Game.findById(req.params.id);
  if (!gameData) {
    return res.status(404).json({
      status: "fail",
      message: "Game not found.",
    });
  }
  const wallet = await Wallet.findOne({
    user_id: req.user._id,
    status: Common.ACTIVE,
  });
  const walletCurrency = await WalletCurrencyModel.findById(
    wallet.wallet_currency_id
  );

  const gameLog = await GameLog.findOne({
    user_id: req.user._id,
    game_id: gameData._id,
  });
  let random = Math.floor(Math.random() * (100 - 1) + 1);

  const nDate = new Date().toLocaleString("en-US", {
    timeZone: "UTC",
  });
  const gameStatus = await GameStatus.findOne({ game_id: gameData._id });
  const gameArray = {
    ...gameData._doc,
    user: req.user ? req.user : null,
    wallet_balance: wallet?.balance || 0,
    currency_code: walletCurrency?.code || "$",
    lastet_game_log: gameLog?._id || null,
    first_random_number: random,
    UTC_Time: nDate,
    total_game_play_count: gameStatus?.count_total_play,
    game_total_invest: gameStatus?.count_total_invest,
  };
  res.status(200).json({
    status: "success",
    data: gameArray,
    message: "High Low Game retrived Successfully",
  });
});



exports.mineGameData = catchAsync(async (req, res, next) => {
  const gameData = await Game.findById(req.params.id);
  if (req.user == null) {
    const gameLog = await GameLog.findOne({
      game_id: gameData._id,
      result: null,
    });
    if (!gameData) {
      return res.status(404).json({
        status: "fail",
        message: "Game not found.",
      });
    }
    const gameStatus = await GameStatus.findOne({ game_id: gameData._id });
    const gameArray = {
      ...gameData._doc,
      gameLog: gameLog,
      total_game_play_count: gameStatus?.count_total_play,
      game_total_invest: gameStatus?.count_total_invest,
    };
    let encryptData = encrypt(gameArray);
    res.status(200).json({
      status: "success",
      data: encryptData,
      message: "Game retrived Successfully",
    });
  } else {
    const gameLog = await GameLog.findOne({
      game_id: gameData._id,
      user_id: req.user ? req.user._id : null,
      result: null,
    });
    const wallet = await Wallet.findOne({
      user_id: req.user._id,
      status: Common.ACTIVE,
    });
    const walletCurrency = await WalletCurrencyModel.findById(
      wallet.wallet_currency_id
    );
    const usergameLogcount = await GameLog.countDocuments({
      user_id: req.user._id,
    });
    const latestGameLog = await GameLog.findOne({
      user_id: req.user?._id,
      game_id: gameData._id,
    });
    // let roundDuration = {
    //     3: [],
    //     5: [],
    //     10: [],
    //     24: []
    // };
    let resultData = [3, 5, 10, 24];
    // let resultData = Object.keys(gameData.data);
    // Object.keys(roundDuration).forEach(key => {
    //     let totalChance = 25 - key;
    //     for (let item = 0; item < totalChance; item++) {
    //         let i = item + 1;
    //         roundDuration[key].push(i * gameData.result_duration)
    //     }
    // })
    if (!gameData) {
      return res.status(404).json({
        status: "fail",
        message: "Game not found.",
      });
    }

    const nDate = new Date().toLocaleString("en-US", {
      timeZone: "UTC",
    });
    // round_duration: roundDuration,
   
    const gameStatus = await GameStatus.findOne({ game_id: gameData._id });
    const gameArray = {
      ...gameData._doc,
      lastet_game_log: latestGameLog?._id || null,
      resultData: resultData,
      gameLog: gameLog,
      user: req.user ? req.user : null,
     UserGmeLogCount:usergameLogcount,
      wallet_balance: wallet?.balance || 0,
      currency_code: walletCurrency?.code || "$",
      UTC_Time: nDate,
      total_game_play_count: gameStatus?.count_total_play,
      game_total_invest: gameStatus?.count_total_invest,
    };
    let encryptData = encrypt(gameArray);
    res.status(200).json({
      status: "success",
      data: encryptData,
      message: "Game retrived Successfully",
    });
  }
});

// update Cashout status
exports.updateCashoutStatus = catchAsync(async (req, res, next) => {
  try {
    const game = await Game.findOne({ alias: "crash" });
    const user = await User.findById(req.params.id);
    if (!game || !user) {
      res.status(404).json({
        status: "fail",
        message: "User or game not found not found.",
      });
    }

    const cashout = await GameLog.updateMany(
      { game_id: game._id, user_id: user._id, cashout_status: Common.ACTIVE },
      { $set: { cashout_status: Common.INACTIVE } }
    );

    //const cashoutData = await Crash.cashoutgetdata();

    if (!cashout) {
      res.status(404).json({
        status: "fail",
        message: "Crash cashout not found.",
      });
    }
    // return change response
    res.status(200).json({
      status: "success",
      message: "Cashout status updated.",
    });
  } catch (error) {
    return next(new AppError("There was an error crash game issue."), 500);
  }
});


exports.getCrashGamePoint = async (req, res, next) => {
  let update_loop = await CrashGameModel.findOne({ status: Common.ACTIVE });
  const encryptCrash = encrypt(update_loop);
  // io?.sockets.emit("game_crashing_value", encryptCrash);
  return res.status(200).json({
    status: "success",
    data: encryptCrash,
    message: "Game retrieved successfully",
  });
};

exports.getCrashHistories = async (req, res, next) => {
  let crashHistories = await CrashGameModel.find({ status: Common.INACTIVE })
    .sort({ createdAt: -1 })
    .limit(10);

  return res.status(200).json({
    status: "success",
    data: crashHistories,
    message: "Game retrieved successfully",
  });
};


exports.headTailData = catchAsync(async (req, res, next) => {
  const gameId = req.params.id;
  const userId = req?.user?._id;
  const game = await Game.findById(gameId);
  const logginUser = await User.findById(userId);
  if (!game || !logginUser) {
    return res.status(422).json({
      status: "fail",
      message: "Game or user not found.",
    });
  }
  const checkGameLog = await GameLog.findOne({
    user_id: logginUser?._id,
    game_id: game._id,
    try: Common.INACTIVE,
  });
  if (!checkGameLog) {
    return res.status(200).json({
      status: "success",
      data: {
        gameLog: null,
      },
      message: "Head and tail game retrived successfully",
    });
  }
  return res.status(200).json({
    status: "success",
    data: {
      gameLog: checkGameLog,
    },
    message: "Head and tail game retrived successfully.",
  });
});
