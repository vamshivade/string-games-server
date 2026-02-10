const Game = require("../../../../models/GameModel");
const GameLog = require("../../../../models/GameLogModel");
const GameStatus = require("../../../../models/GameStatusModel");
const User = require("../../../../models/UserModel");
const Wallet = require("../../../../models/Wallet");
const WalletCurrency = require("../../../../models/WalletCurrencyModel");
const DailyRewardplan = require("../../../../models/DailyRewardPlanModel");
const Common = require("../../../../common/common");
const Mine = require("./Mines");
require("dotenv").config();
const { decrypt } = require("../../../../common/commonFunctions");
const WIN = true;
const LOSS = false;
const FALSE = false;

let io = null;

exports.socketIo = (socket) => {
  io = socket;
  socket.on("join_room", (room) => {
    socket.join(room);
  });
  socket.on("connect", async (socket) => {
    console.log("socket connected");
  });
};

// mines Games Data
exports.mineGameData = async (data) => {
  const gameData = await Game.findById(data.game_id);
  const logginUser = await User.findById(data.user_id);
  const gameLog = await GameLog.findOne({
    game_id: gameData._id,
    user_id: logginUser?._id,
    result: null,
  });

  let resultData = [3, 5, 10, 24];

  if (!gameData) {
    return {
      status: "fail",
      message: "Mine Game not found.",
    };
  }
  const gameArray = {
    ...gameData._doc,
    // round_duration: roundDuration,
    resultData: resultData,
    gameLog: gameLog,
    user: logginUser ? logginUser : null,
  };
  return {
    status: "success",
    data: gameArray,
    message: "Game retrived Successfully",
  };
};

// play mine games
exports.playMineGames = async (data) => {
  data = decrypt(data);
  
  const { invest_amount, user_game_select, user_id, game_data, game_id } = data;
  console.log(data,"data Mine");
if(!invest_amount|| !user_game_select|| !user_id|| !game_data|| !game_id){
  return {
    status: "fail",
    message: "All fields are required.",
  };
}
  const logginUser = await User.findById(user_id);
  if (!logginUser) {
    return {
      status: "fail",
      message: "User not found.",
    };
  }
  const games = await Game.findById(game_id);
  let investAmount = parseFloat(invest_amount);
  const wallet = await Wallet.findOne({
    user_id: logginUser._id,
    status: Common.ACTIVE,
  });
  const walletCurrency = await WalletCurrency.findById(
    wallet.wallet_currency_id
  );

  if (!games) {
    return {
      status: "fail",
      message: "Game not found.",
    };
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
      message: "Ops! You have no sufficient balance.",
    };
  }
  const checkGameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: logginUser._id,
    result: null,
  });
  if (checkGameLog) {
    return {
      status: "fail",
      message: "Ops! Game is already running",
    };
  }
  const gameLog = await GameLog.create({
    user_id: logginUser._id,
    wallet_currency_id: walletCurrency._id,
    game_id: games._id,
    user_select: user_game_select,
    result: null,
    invest: investAmount,
    win_status: LOSS,
    status: FALSE,
    data: game_data,
  });
  const gameStatus = await GameStatus.findOne({ game_id: games._id });

  if (gameStatus) {
    const total_invest =
      parseFloat(gameStatus.count_total_invest) + parseFloat(invest_amount);

    const updateGameStatus = await GameStatus.findByIdAndUpdate(
      gameStatus._id,
      {
        $inc: { count_total_play: 1 },
        $set: { count_total_invest: total_invest },
      },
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

  


    const totalGameLog = await GameLog.find({
      user_id: logginUser._id,
      game_id: games._id,
    });
    const number = Mine.verifyCrash(user_game_select, totalGameLog.length);
    // 3) If everything ok, send token to client

    const currentDate = new Date(); // Get the current date
    const walletcurrency = await WalletCurrency.findOne({ code: "USDT" });
    const minAmount = await DailyRewardplan.findOne({
      wallet_currency_id: walletcurrency?._id,
    });

    
  let dataToreturn = latestWallet.balance.toFixed(2);
  return {
    status: "success",
    data: {
      balance: dataToreturn,
    },
    message: "Game Created Successfully",
  };
};

// mines Games Result
exports.mineGameResults = async (data) => {
  const { game_id, win_status, win_amount, user_id } = data;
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
  if (!games || !winGameLog) {
    return {
      status: "fail",
      message: "Game or win game log not found.",
    };
  }
  if (games.alias != "mines") {
    return {
      status: "fail",
      message: "Please select a mines game.",
    };
  }
  let winAmount = 0;
  if (games.invest_back == true) {
    winAmount = winGameLog.invest + parseFloat(win_amount);
  } else {
    winAmount = parseFloat(win_amount);
  }
  //GameService.createReferralHistroy(logginUser);
  if (win_status == "win" || win_status == "Win") {
    const userBalance = wallet.balance + winAmount;
    await wallet.updateOne(
      {
        balance: userBalance.toFixed(2),
      },
      {
        new: true,
      }
    );
   
    await winGameLog.updateOne({
      $set: {
        win_amount: winAmount,
        result: win_amount,
        win_status: WIN,
        status: true,
      },
    });
  } else {
    await winGameLog.updateOne({
      $set: {
        win_amount: winAmount,
        result: win_amount,
        win_status: LOSS,
        status: true,
      },
    });
  
  }
  const user = await User.findById(user_id);
  gameLogs = {
    game_result: win_status,
    wallet: wallet.balance.toFixed(2),
    win_amount: winAmount.toFixed(2),
  };

  // let dailyChallenges = await Helper.dailyChallenges(logginUser);
  // let weeklyChallenges = await Helper.weeklyChallenges(logginUser);

  // game logs api
  return {
    status: "success",
    data: gameLogs,
    message: "Game result retrived Successfully",
  };
};

// play mine games
exports.playExistingMineGames = async (data) => {
  data = decrypt(data);
  const { user_game_select, user_id, game_id } = data;
  const logginUser = await User.findById(user_id);
  const games = await Game.findById(game_id);
  if (!games || !logginUser) {
    return {
      status: "fail",
      message: "Game or user not found.",
    };
  }
  const checkGameLog = await GameLog.findOne({
    game_id: games?._id,
    user_id: logginUser?._id,
    result: null,
  });
  if (!checkGameLog) {
    return {
      status: "fail",
      message: "Game Log not found.",
    };
  }
  await checkGameLog.updateOne(
    {
      data: user_game_select,
    },
    {
      new: true,
    }
  );
  // 3) If everything ok, send token to client
  return {
    status: "success",
    data: null,
    message: "Game Log Saved Successfully",
  };
};
