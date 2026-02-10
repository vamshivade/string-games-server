const Game = require("../../../models/GameModel");
const GameLog = require("../../../models/GameLogModel");
const User = require("../../../models/UserModel");
const Wallet = require("../../../models/Wallet");
const WalletCurrency = require("../../../models/WalletCurrencyModel");

const Common = require("../../../common/common");
const GameService = require("../../../controllers/User/Games/GameService");
const Helper = require("../../../utils/Helper");

const GameStatus = require("../../../models/GameStatusModel");

const WIN = true;
const LOSS = false;

const FALSE = false;

exports.playGames = async (data) => {
  const { user_game_select, invest_amount, user_id, game_id } = data;
  let investAmount = parseFloat(invest_amount);
  const logginUser = await User.findById(user_id);
  if (!logginUser) {
    return {
      status: "fail",
      message: "User not found.",
    };
  }
  const wallet = await Wallet.findOne({
    user_id: logginUser._id,
    status: Common.ACTIVE,
  });
  const walletCurrency = await WalletCurrency.findById(
    wallet.wallet_currency_id
  );
  const games = await Game.findById(game_id);

  if (!games) {
    return {
      status: "fail",
      message: "Game not found.",
    };
  }
  if (games.alias == "spin-wheel") {
    const gameSelects = ["red", "white"];
    if (!gameSelects.includes(user_game_select)) {
      return {
        status: "fail",
        message: "Plz select user game red or white selection.",
      };
    }
  } else if (games.alias == "head-tail") {
    const gameSelects = ["head", "tail"];
    if (!gameSelects.includes(user_game_select)) {
      return {
        status: "fail",
        message: "Plz select user game hear or tail selection.",
      };
    }
  } else if (games.alias == "dice") {
    const gameSelects = ["1", "2", "3", "4", "5", "6"];
    if (!gameSelects.includes(user_game_select)) {
      return {
        status: "fail",
        message: "Plz select user game one to six selection.",
      };
    }
  } else if (games.alias == "high-low") {
    const gameSelects = ["even", "odd", "equal", "lt", "gt"];
    if (!gameSelects.includes(user_game_select)) {
      return {
        status: "fail",
        message: "Plz select user game even,equal,less,grater,odd selection.",
      };
    }
  }
  if (investAmount < games.min_limit) {
    return {
      status: "fail",
      message: "You have minimum game limit required",
    };
  }
  if (investAmount > games.max_limit) {
    return {
      status: "fail",
      message: "You have maximum game limit required",
    };
  }
  if (investAmount > wallet.balance) {
    return {
      status: "fail",
      message: "Opps! You have no sufficient balance.",
    };
  }
  const checkGameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: logginUser._id,
    result: null,
  });
  if (checkGameLog) {
    await checkGameLog.updateOne({
      user_select: user_game_select,
      result: user_game_select,
      win_status: LOSS,
      win_amount: 0,
      status: true,
    });
  }
  const gameLog = await GameLog.create({
    user_id: logginUser._id,
    game_id: games._id,
    wallet_currency_id: walletCurrency._id,
    user_select: user_game_select,
    result: null,
    invest: investAmount,
    win_status: LOSS,
    status: FALSE,
  });
  const gameStatus = await GameStatus.findOne({ game_id: games._id });

  if (gameStatus) {
    const total_invest = parseFloat(gameStatus.count_total_invest) + parseFloat(invest_amount);

    const updateGameStatus = await GameStatus.findByIdAndUpdate(
      gameStatus._id,
      { $inc: { count_total_play: 1 }, $set: { count_total_invest: total_invest } },
      { new: true }
    );

  } else {
    console.log("GameStatus not found for game_id:", games._id);
  }
  let balance = 0;
  if (walletCurrency.code === "USDT") {

      balance = wallet.balance - investAmount;
      await wallet.updateOne(
        {
          balance: balance,
        },
        {
          new: true,
        }
      );
 
  } else {
    balance = wallet.balance - investAmount;
    await wallet.updateOne(
      {
        balance: balance,
      },
      {
        new: true,
      }
    );
  }
  const latestWallet = await Wallet.findOne({
    user_id: user_id,
    status: Common.ACTIVE,
  });

  return {
    status: "success",
    data: {
      balance: latestWallet.balance.toFixed(2),
    },
    message: "Game Created Successfully",
  };
};

// Get Game Result api
exports.gameResults = async (data) => {
  const { game_result, game_id, user_id } = data;
  let gameLogs = null;
  const games = await Game.findById(game_id);
  const logginUser = await User.findById(user_id);
  const wallet = await Wallet.findOne({
    user_id: logginUser._id,
    status: Common.ACTIVE,
  });
  const winGameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: logginUser._id,
    result: null,
  });

  let degree = null;
  let gameStatus = null;
  let gameResult = null;
  if (!games || !winGameLog) {
    return {
      status: "fail",
      message: "Game or win game log not found.",
    };
  }
  let winAmount = 0;
  if (games.invest_back == true) {
    winAmount = winGameLog.invest + (winGameLog.invest * games.win) / 100;
  } else {
    winAmount = (winGameLog.invest * games.win) / 100;
  }
  if (games.alias == "spin-wheel") {
    gameResult = winGameLog.user_select === game_result ? "win" : "loss";
    let gameResultStatus = null;

    // let randomGame = Math.floor(Math.random() * 100);
    // randomGame <= parseInt(games.probable_win) &&
    if (gameResult === "win") {
      gameStatus = WIN;
      gameResultStatus = "win";
    } else {
      gameStatus = LOSS;
      gameResultStatus = "loss";
    }
    GameService.createReferralHistroy(logginUser);
    let latestBalance = GameService.endGameResult(
      logginUser,
      games,
      gameStatus,
      game_result
    );
    // let dailyChallenges = await Helper.dailyChallenges(logginUser);
    // let weeklyChallenges = await Helper.weeklyChallenges(logginUser);

    gameLogs = {
      game_result: gameResultStatus,
      wallet: await latestBalance,
      win_amount: gameStatus == WIN ? winAmount : 0,
      degree: degree,
    };

    let dailyChallenges = await Helper.dailyChallenges(logginUser);
    let weeklyChallenges = await Helper.weeklyChallenges(logginUser);

  } else if (games.alias == "head-tail") {
    let random = Math.floor(Math.random() * 2);
    let gameResultStatus = null;
    if (games.probable_win == 100) {
      gameResult = winGameLog.user_select;
      gameStatus = WIN;
      gameResultStatus = "win";
    } else {
      gameResult = random ? "head" : "tail";
      if (gameResult == winGameLog.user_select) {
        gameStatus = WIN;
        gameResultStatus = "win";
      } else {
        gameStatus = LOSS;
        gameResultStatus = "loss";
      }
    }
  
    GameService.createReferralHistroy(logginUser);
    let latestBalance = GameService.endGameResult(
      logginUser,
      games,
      gameStatus,
      gameResult
    );

    let dailyChallenges = await Helper.dailyChallenges(logginUser);
    let weeklyChallenges = await Helper.weeklyChallenges(logginUser);
    gameLogs = {
      game_result: gameResultStatus,
      user_game_select: winGameLog.user_select,
      wallet: await latestBalance,
      win_amount: gameStatus == WIN ? winAmount : 0,
      server_result: gameResult,
    };
  } else if (games.alias == "dice") {
    let random = Math.floor(Math.random() * 6 + 1);
    let gameResultStatus = null;
    gameResult = random;
    if (winGameLog.user_select == random) {
      gameStatus = WIN;
      gameResultStatus = "win";
    } else {
      gameStatus = LOSS;
      gameResultStatus = "loss";
    }
 
    GameService.createReferralHistroy(logginUser);
    let latestBalance = GameService.endGameResult(
      logginUser,
      games,
      gameStatus,
      gameResult
    );
    let dailyChallenges = await Helper.dailyChallenges(logginUser);
    let weeklyChallenges = await Helper.weeklyChallenges(logginUser);

    gameLogs = {
      game_result: gameResultStatus,
      wallet: await latestBalance,
      user_game_select: winGameLog.user_select,
      win_amount: gameStatus == WIN ? winAmount : 0,
      server_result: gameResult,
    };
  }
  // game logs api
  return {
    status: "success",
    data: gameLogs,
    message: "Game result retrieved Successfully",
  };
};




exports.getAllGameHistory = async (data) => {
  const gamesHistory = await GameLog.findOne({
    result: { $ne: null },
    is_dummy: false,
    cashout_status: true,
  })
    .sort({ createdAt: -1 })
    .populate([
      {
        path: "user_id",
        select: {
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
    data: gamesHistory,
    message: "Game History Retrieved Successfully",
  };
};



exports.getPlayGameCount = async (data) => {
  const { game_id } = data;

  if (!game_id) {
    return {
      status: "fail",
      message: "Game Id Must Be Required.",
    };
  }
  // Find the game
  const game = await Game.findById(game_id);
  if (!game) {
    return {
      status: "fail",
      message: "Game Not Found.",
    };
  }

  try {
    const gameplay = await GameStatus.findOne({game_id : game_id });
    return {
      status: "success",
      total_game_play: gameplay.count_total_play,
      total_game_invest: gameplay.count_total_invest,
      message: "Play Count and Invest Get Successfully",
    }
  } catch (error) {
    return {
      status: "error",
      message:
        "An error occurred while fetching Play Count and Invest status.",
    };
  }
};

exports.getPlayCrashGameCount = async () => {
  try {
    const gameplay = await GameStatus.findOne({game_id : "63fc5f63a40a097fd0c2a260" });
    return {
      status: "success",
      total_game_play: gameplay.count_total_play,
      total_game_invest: gameplay.count_total_invest,
      message: "Play Count and Invest Get Successfully",
    }
  } catch (error) {
    return {
      status: "error",
      message:
        "An error occurred while fetching Play Count and Invest status.",
    };
  }
};
