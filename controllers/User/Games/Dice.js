const Game = require("../../../models/GameModel");
const GameLog = require("../../../models/GameLogModel");
const GameStatus = require("../../../models/GameStatusModel");
const booster = require('../../../models/Booster');
const User = require("../../../models/UserModel");
const Wallet = require("../../../models/Wallet");
const WalletCurrency = require("../../../models/WalletCurrencyModel");
const DailyRewardplan = require("../../../models/DailyRewardPlanModel");
const PlayController = require("../../../controllers/User/socket/PlayController");
const Common = require("../../../common/common");




const WIN = true;
const LOSS = false;
const ACTIVE = true;
const FALSE = false;

let io = null;
let hash = null;
let salt = null;
exports.socketIo = (socket) => {
  io = socket;
  socket.on("join_room", (room) => {
    socket.join(room);
  });
  socket.on("connect", async (socket) => {
    console.log("socket connected");
  });
};

exports.playGames = async (data) => {
  const { user_game_select, invest_amount, user_id, game_id, booster_status } = data;
  console.log(data, "data Dice");
  if (!user_game_select || !invest_amount || !user_id || !game_id || !booster_status) {
    return {
        status: 'fail',
        message: "All fields are required",
    };
   }
  let investAmount = parseFloat(invest_amount);
  const logginUser = await User.findById(user_id);
  if(!logginUser){
    return {
      status: 'fail',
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
  if (games.alias == "dice") {
    const gameSelects = ["gt", "lt", "eq"];
    if (!gameSelects.includes(user_game_select)) {
      return {
        status: "fail",
        message: "Plz select user game gt lt or eq selection.",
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
  // if (investAmount >= games.max_profit) {
  //   investAmount = games.max_profit;
  // }
  const checkGameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: logginUser._id,
    result: null,
  });
  if (checkGameLog) {
    await checkGameLog.updateOne({
      user_select: user_game_select,
      BoosterActive: booster_status,
      result: user_game_select,
      win_status: LOSS,
      win_amount: 0,
      status: true,
    });
  }
  await GameLog.create({
    user_id: logginUser._id,
    game_id: games._id,
    BoosterActive: booster_status,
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
    
    const currentDate = new Date(); // Get the current date
    const walletcurrency = await WalletCurrency.findOne({ code: "USDT" });
    const minAmount = await DailyRewardplan.findOne({
      wallet_currency_id: walletcurrency?._id,
    });
 
  

  // game create successfully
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
  const { game_id, user_id,Booster_Id } = data;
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
  // let bankRoll = await BankRoll.findOne({
  //   game_id: games?._id,
  // });
  // let bankRollAmount = bankRoll?.amount;
  // let eachPlayerBankRollAmount = (bankRollAmount * 0.75) / 100;
  let gameStatus = null;
  let gameResult = null;
  let gameResultStatus = null;
  let currentMultipler = null;
  if (!games || !winGameLog) {
    return {
      status: "fail",
      message: "Game or win game log not found.",
    };
  }
  let multiply = parseInt(games.multiply);
  let useSelectData = games.data;
  let dice1 = Math.floor(Math.random() * 6 + 1);
  let dice2 = Math.floor(Math.random() * 6 + 1);
  let game_result = dice1 + dice2;
  gameResult = parseInt(game_result);
  // Calculate probabilities
  const probabilities = {
    lessThan7: 5 / 11,
    greaterThan7: 5 / 11,
    equalTo7: 1 / 11,
  };
  // Calculate potential winnings based on selected option and bet amount
  let potentialWinnings = 0;
  if (winGameLog.user_select === "lt" && gameResult < multiply) {
    potentialWinnings =
      parseFloat(winGameLog.invest) * (1 / probabilities.lessThan7);
  } else if (winGameLog.user_select === "gt" && gameResult > multiply) {
    potentialWinnings =
      parseFloat(winGameLog.invest) * (1 / probabilities.greaterThan7);
  } else if (winGameLog.user_select === "eq" && gameResult === multiply) {
    potentialWinnings =
      parseFloat(winGameLog.invest) * (1 / probabilities.equalTo7);
  }
  if (potentialWinnings > 0) {
    gameStatus = WIN;
    gameResultStatus = "win";
    currentMultipler = useSelectData[winGameLog.user_select];
  } else {
    gameStatus = LOSS;
    currentMultipler = 0;
    gameResultStatus = "loss";
  }

  let withoutCalculateWinAmount = 0;
  console.log(winGameLog, "winGameLog");
  if (winGameLog.BoosterActive === "Active") {
    const boosterdata = await booster.findById({_id:Booster_Id}).select('Booster_Multiplier')
    
    if (games.invest_back == true) {
      console.log((winGameLog.invest + winGameLog.invest * currentMultipler) * boosterdata.Booster_Multiplier,"(winGameLog.invest + winGameLog.invest * currentMultipler) * boosterdata.Booster_Multiplier");
      
      withoutCalculateWinAmount =
        (winGameLog.invest + winGameLog.invest * currentMultipler) * boosterdata.Booster_Multiplier;
    } else {
      console.log((withoutCalculateWinAmount = winGameLog.invest * currentMultipler) * boosterdata.Booster_Multiplier,"(withoutCalculateWinAmount = winGameLog.invest * currentMultipler) * boosterdata.Booster_Multiplier;");
      withoutCalculateWinAmount = (winGameLog.invest * currentMultipler) * boosterdata.Booster_Multiplier;
    }

  } else {
    if (games.invest_back == true) {
      withoutCalculateWinAmount =
        winGameLog.invest + winGameLog.invest * currentMultipler;
    } else {
      withoutCalculateWinAmount = winGameLog.invest * currentMultipler;
    }
  }
  let winAmount = parseFloat(withoutCalculateWinAmount).toFixed(2);
  // if (winAmount >= eachPlayerBankRollAmount) {
  //   gameStatus = LOSS;
  //   currentMultipler = 0;
  //   gameResultStatus = "loss";
  // }
  //GameService.createReferralHistroy(logginUser);
  if (gameStatus == WIN) {
    let userBalance = parseFloat(wallet.balance) + parseFloat(winAmount);
   
    await wallet.updateOne({
      balance: parseFloat(userBalance).toFixed(2),
    });
    await winGameLog.updateOne(
      {
        $set: {
          win_amount: winAmount,
          result: gameResult,
          win_status: WIN,
          multiply: currentMultipler,
          status: ACTIVE,
        },
      },
      {
        new: true,
      }
    );
  } else {
  
    await winGameLog.updateOne(
      {
        $set: {
          win_amount: 0,
          result: gameResult,
          multiply: currentMultipler,
          win_status: LOSS,
          status: Common.ACTIVE,
        },
      },
      {
        new: true,
      }
    );
  }
  const latestWallet = await Wallet.findOne({
    user_id: logginUser._id,
    status: Common.ACTIVE,
  });
  gameLogs = {
    game_result: gameResultStatus,
    dice1: dice1,
    dice2: dice2,
    wallet: latestWallet.balance,
    user_game_select: winGameLog.user_select,
    win_amount: gameStatus == WIN ? winAmount : 0,
    server_result: gameResult,
  };
  // let dailyChallenges = await Helper.dailyChallenges(logginUser);
  let DashboardResult = await PlayController.getAllGameHistory(data);

  // game logs api
  return {
    status: "success",
    data: gameLogs,
    message: "Game result retrived Successfully",
  };
};
