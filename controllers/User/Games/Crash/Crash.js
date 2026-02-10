const Game = require("../../../../models/GameModel");
const GameLog = require("../../../../models/GameLogModel");
const GameStatus = require("../../../../models/GameStatusModel");
const booster = require('../../../../models/Booster');
const BoosterTransaction = require('../../../../models/BoosterTransaction');
const CrashGame = require("../../../../models/CrashGameModel");
const endCrashGame = require("./CrashGameLogic");
const User = require("../../../../models/UserModel");
const Wallet = require("../../../../models/Wallet");
const WalletCurrency = require("../../../../models/WalletCurrencyModel");
const Common = require("../../../../common/common");
const Crash = require("./Crash");
const PlayController = require("../../../User/socket/PlayController");
const Helper = require("../../../../utils/Helper");
const GeneralSetting = require("../../../../models/GeneralSettingModel");
const { encrypt, decrypt } = require("../../../../common/commonFunctions");

let io = null;
let hash = null;
let salt = null;
let activeCrashGameListData = [];

exports.socketIo = (socket) => {
  io = socket;
  socket.on("connection", async (socket) => {
    console.log("socket connected");

    socket.on("join_crash_room", async (data) => {
      console.log("user enter in room : ");
      socket.join("join_crash_room");
      // Check if the current socket is in the "join_crash_room"
      let response = null;
      const isUserInRoom = socket?.rooms;
      if (isUserInRoom.has("join_crash_room")) {
        response = {
          success: "success",
          message: "User room join successfully",
        };
      } else {
        response = {
          success: "failure",
          message: "User couldn't join the room",
        };
      }

      socket.emit("return_room_join", response);
      let activeCrashPlayerList = Crash.activeCrashGameList();
      io?.to("join_crash_room").emit(
        "active_crash_game_list",
        encrypt(activeCrashPlayerList)
      );
    });

    socket.on("leave_crash_room", async () => {
      socket.leave("join_crash_room");

      socket.emit("return_leave_crash_room", {
        success: "success",
        message: "User exit room successfully",
      });
    });

    // Event listener for reconnection
    socket.on("reconnect", () => {
      console.log(`Reconnected after`);
    });
  });
};

exports.activeCrashGameList = () => {
  try {
    if (!activeCrashGameListData || activeCrashGameListData.length === 0) {
      return {
        status: "success",
        data: [],
        totalBetAmount: 0,
        message: "No active game logs found.",
      };
    }

    let totalBetAmount = 0;

    const processedLogs = activeCrashGameListData.map((element) => {
      const cashOutAmount =
        element.win_amount > 0 ? parseFloat(element.win_amount) : 0;
      const investAmount = element.invest > 0 ? parseFloat(element.invest) : 0;
      const winAmount = cashOutAmount - investAmount;
      const profit = winAmount >= 0 ? winAmount : 0;

      let payoutResult = null;
      if (element?.is_crash_auto_bet) {
        payoutResult = element?.result;
      } else {
        const payout =
          element?.result == null ? 0 : parseFloat(element?.result)?.toFixed(2);
        payoutResult = payout;
      }

      totalBetAmount += investAmount;

      return {
        _id: element._id,
        user_id: element.user_id,
        wallet_currency_id: element.wallet_currency_id,
        bet_amount: element.invest,
        payout: parseFloat(element.user_select),
        payoutResult: payoutResult,
        cashout_amount: cashOutAmount, // Corrected variable name
        profit: profit,
      };
    });

    return {
      status: "success",
      data: {
        processedLogs,
        totalBetAmount,
        activeGameLogs: activeCrashGameListData.length,
      },
      message: "Active game logs retrieved successfully.",
    };
  } catch (error) {
    return {
      status: "error",
      message: "An error occurred while fetching active game logs.",
    };
  }
};

// play crash games
exports.playCrashGames = async (data) => {
  const {
    user_id,
    invest_amount,
    // payout_multiplier,
    // fifty_percent_payout_multiplier,
    booster_status,
    game_id,
  } = data;
  // console.log(data);
  const investAmount = parseFloat(invest_amount);
  if (user_id === null || user_id === "undefined") {
    return {
      status: "fail",
      message: "User Id must be required.",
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
  const wallet = await Wallet.findOne({
    user_id: logginUser?._id,
    status: Common.ACTIVE,
  });
  if (!wallet) {
    return {
      status: "fail",
      message: "wallet not found.",
    };
  }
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
      message: "Opps! You have no sufficient balance.",
    };
  }
  const checkGameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: logginUser._id,
    result: null,
  });

  if (checkGameLog) {
    return {
      status: "error",
      message: `Bid Amount Is Already Set For This User And Game.`,
    };
  }


  const gameLogData = await GameLog.create({
    user_id: logginUser._id,
    wallet_currency_id: walletCurrency._id,
    game_id: games._id,
    user_select: null,
    BoosterActive: booster_status,
    // fifty_percent_payout_multiplier: fifty_percent_payout_multiplier,
    result: null,
    try: Common.ACTIVE,
    invest: investAmount,
    win_status: Common.LOSS,
    status: Common.ACTIVE,
    cashout_status: false,
    is_bot_round: false,
    is_dummy: logginUser.is_dummy ? true : false,
  });
  const findGameLog = await GameLog.findOne({ _id: gameLogData._id })
    .select(
      "_id user_id wallet_currency_id try user_select result win_amount invest is_bot_round is_crash_auto_bet"
    )
    .populate({
      path: "user_id",
      select: "_id username", // Specify the fields you want to populate
    })
    .populate({
      path: "wallet_currency_id",
      select: "_id image", // Specify the fields you want to populate
    });
  activeCrashGameListData.push(findGameLog);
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
   
  
  let activeCrashPlayerList = Crash.activeCrashGameList();
  io?.to("join_crash_room").emit(
    "active_crash_game_list",
    encrypt(activeCrashPlayerList)
  );
  return {
    status: "success",
    data: {
      balance: latestWallet.balance.toFixed(2),
    },
    message: "Game Created Successfully",
  };
};

// play bot crash games
exports.playBotCrashGames = async (data) => {
  const {
    user_id,
    invest_amount,
    payout_multiplier,
    booster_status,
    // fifty_percent_payout_multiplier,
    game_id,
  } = data;
  // console.log(data);
  const investAmount = parseFloat(invest_amount);
  if (user_id === null || user_id === "undefined") {
    return {
      status: "fail",
      message: "User Id must be required.",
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
  const wallet = await Wallet.findOne({
    user_id: logginUser?._id,
    status: Common.ACTIVE,
  });
  if (!wallet) {
    return {
      status: "fail",
      message: "wallet not found.",
    };
  }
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
      message: "Opps! You have no sufficient balance.",
    };
  }
  const checkGameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: logginUser._id,
    result: null,
  });

  if (checkGameLog) {
    return {
      status: "error",
      message: `Bid Amount Is Already Set For This User And Game.`,
    };
  }

  await GameLog.create({
    user_id: logginUser._id,
    wallet_currency_id: walletCurrency._id,
    game_id: games._id,
    user_select: payout_multiplier,
    BoosterActive: booster_status,
    // fifty_percent_payout_multiplier: fifty_percent_payout_multiplier,
    result: null,
    try: Common.ACTIVE,
    invest: investAmount,
    win_status: Common.LOSS,
    status: Common.ACTIVE,
    cashout_status: false,
    is_bot_round: true,
    is_dummy: logginUser.is_dummy ? true : false,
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
  }
  let balance = 0;
  balance = wallet.balance - investAmount;
  await wallet.updateOne(
    {
      balance: balance,
    },
    {
      new: true,
    }
  );
  const latestWallet = await Wallet.findOne({
    user_id: user_id,
    status: Common.ACTIVE,
  });

 
  let activeCrashPlayerList = Crash.activeCrashGameList();
  io?.to("join_crash_room").emit(
    "active_crash_game_list",
    encrypt(activeCrashPlayerList)
  );

  let getplayCrashGameCount = await PlayController.getPlayCrashGameCount();
  io?.to("join_crash_room").emit(
    "return_total_crash_play_count",
    getplayCrashGameCount
  );
  return {
    status: "success",
    data: {
      balance: latestWallet.balance.toFixed(2),
    },
    message: "Game Created Successfully",
  };
};

exports.manualCashoutEarly = async (data) => {
  let { game_id, user_id, current_multiplier,Booster_Id } = data;
  let gameLogs = null;
  const boosterdata = await booster.findById(Booster_Id)
  const games = await Game.findById(game_id);
  const logginUser = await User.findById(user_id);
  const wallet = await Wallet.findOne({
    user_id: logginUser._id,
    status: Common.ACTIVE,
  });
  let latestCashGame = await CrashGame.findOne({ status: Common.ACTIVE });
  const winGameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: logginUser._id,
    result: null,
    cashout_status: false,
  });
  if (!games || !winGameLog) {
    return {
      status: "fail",
      message: "Game or win game log not found.",
    };
  }
  if (games.alias != "crash") {
    return {
      status: "success",
      message: "Crash game not found.",
    };
  }
  let winAmount = 0;
  let winStatus = true;
  // let time_elapsed = (Date.now() - phase_start_time) / 1000.0;
  // current_multiplier = (1.0024 * Math.pow(1.0718, time_elapsed)).toFixed(2);
  if (winGameLog.is_auto_cashout) {
    
    if(winGameLog.BoosterActive ==="Active"){
    if (games.invest_back == true) {
      winAmount = (winGameLog.invest + winGameLog.invest * current_multiplier)*boosterdata.Booster_Multiplier;
    } else {
      (winAmount = winGameLog.invest * current_multiplier)*boosterdata.Booster_Multiplier;
    }
  }else{
    if (games.invest_back == true) {
      winAmount = winGameLog.invest + winGameLog.invest * current_multiplier;
    } else {
      winAmount = winGameLog.invest * current_multiplier;
    }
  }
    // console.log("winAmount1 : ", winAmount);
    // console.log("current_multiplier : ", current_multiplier);
    const userBalance = wallet.balance + winAmount;
    winStatus = "win";
    await wallet.updateOne(
      {
        balance: userBalance.toFixed(2),
      },
      {
        new: true,
      }
    );
    const cashoutAmount = parseFloat(winGameLog.win_amount);
    const investAmount = parseFloat(winGameLog.invest);
    const profitWinAmount = cashoutAmount - investAmount;
    //const profit = winAmount >= 0 ? winAmount : -parseInt(gameLog.invest);
    const profit =
      typeof winGameLog.win_amount !== "undefined"
        ? profitWinAmount >= 0
          ? profitWinAmount
          : 0
        : 0;
   
    await winGameLog.updateOne({
      $set: {
        win_amount: winAmount.toFixed(2),
        result: current_multiplier,
        win_status: true,
        profit: profit,
        crash_game_id: latestCashGame?._id,
        status: true,
        try: Common.ACTIVE,
        cashout_status: true,
        is_bot_round: false,
        is_crash_game_running: false,
        is_auto_cashout: false,
      },
    });
    const findGameLog = await GameLog.findOne({ _id: winGameLog._id })
      .select(
        "_id user_id wallet_currency_id try user_select result win_amount invest is_bot_round is_crash_auto_bet"
      )
      .populate({
        path: "user_id",
        select: "_id username", // Specify the fields you want to populate
      })
      .populate({
        path: "wallet_currency_id",
        select: "_id image", // Specify the fields you want to populate
      });
    const indexLatestCrashGameLogUpdate = activeCrashGameListData.findIndex(
      (element) => element._id.toString() === findGameLog.id
    );
    activeCrashGameListData[indexLatestCrashGameLogUpdate] = findGameLog;
    if (logginUser?.number_of_bet_crash > 0) {
      const calculateBet = logginUser?.number_of_bet_crash - 1;
      await logginUser.updateOne({
        number_of_bet_crash: calculateBet,
        is_cash_out: true,
        is_auto_bet_crash: logginUser?.number_of_bet_crash == 1 ? false : true,
        total_number_of_bet_crash:
          logginUser?.number_of_bet_crash == 1
            ? 0
            : logginUser?.total_number_of_bet_crash,
      });
    }
  } else {
    let investAmount = parseFloat(winGameLog.invest).toFixed(2);
    // if (winGameLog.is_crash_game_running) {
    //   investAmount = parseFloat(investAmount / 2).toFixed(2);
    // }
    if(winGameLog.BoosterActive ==="Active"){
      if (games.invest_back == true) {
        winAmount = investAmount + investAmount * current_multiplier*boosterdata.Booster_Multiplier;
      } else {
        winAmount = investAmount * current_multiplier*boosterdata.Booster_Multiplier;
      }
    }else{
      if (games.invest_back == true) {
        winAmount = investAmount + investAmount * current_multiplier;
      } else {
        winAmount = investAmount * current_multiplier;
      }
    }
    // console.log("winAmount1 : ", winAmount);
    // console.log("current_multiplier : ", current_multiplier);
    const userBalance = wallet.balance + winAmount;
    winStatus = "win";
    await wallet.updateOne(
      {
        balance: userBalance.toFixed(2),
      },
      {
        new: true,
      }
    );
    const cashoutAmount = parseFloat(winGameLog.win_amount);
    const profitWinAmount = cashoutAmount - investAmount;
    //const profit = winAmount >= 0 ? winAmount : -parseInt(gameLog.invest);
    const profit =
      typeof winGameLog.win_amount !== "undefined"
        ? profitWinAmount >= 0
          ? profitWinAmount
          : 0
        : 0;
    
    const calculateWinAmount = winGameLog.win_amount;
    // winGameLog.win_amount + winGameLog.fifty_percent_win_amount;
    await winGameLog.updateOne({
      $set: {
        win_amount:
          calculateWinAmount == 0
            ? winAmount.toFixed(2)
            : calculateWinAmount.toFixed(2),
        result: current_multiplier,
        win_status: true,
        profit: profit,
        crash_game_id: latestCashGame?._id,
        status: true,
        try: Common.ACTIVE,
        cashout_status: true,
        is_bot_round: false,
        is_crash_game_running: true,
      },
    });
    const findGameLog = await GameLog.findOne({ _id: winGameLog._id })
      .select(
        "_id user_id wallet_currency_id try user_select result win_amount invest is_bot_round is_crash_auto_bet"
      )
      .populate({
        path: "user_id",
        select: "_id username", // Specify the fields you want to populate
      })
      .populate({
        path: "wallet_currency_id",
        select: "_id image", // Specify the fields you want to populate
      });
    const indexLatestCrashGameLogUpdate = activeCrashGameListData.findIndex(
      (element) => element._id.toString() === findGameLog.id
    );
    activeCrashGameListData[indexLatestCrashGameLogUpdate] = findGameLog;
  }
  // const cashoutData = await Crash.cashoutGameLog();
  // io.sockets.emit("return_crash_cashout", cashoutData);
  const latestUserWallet = await Wallet.findOne({
    user_id: logginUser._id,
    status: Common.ACTIVE,
  });
  gameLogs = {
    game_result: winStatus,
    wallet: latestUserWallet.balance.toFixed(2),
    win_amount: winAmount.toFixed(2),
  };
  let activeCrashPlayerList = Crash.activeCrashGameList();
  io?.to("join_crash_room").emit(
    "active_crash_game_list",
    encrypt(activeCrashPlayerList)
  );
  // let dailyChallenges = await Helper.dailyChallenges(logginUser);
  // let weeklyChallenges = await Helper.weeklyChallenges(logginUser);

  // game logs api
  return {
    status: "success",
    data: gameLogs,
    message: "Game result Successfully",
  };
};

// 50 % manual CashOut Early
exports.fiftyPercentManualCashoutEarly = async (data) => {
  let { game_id, user_id, current_multiplier } = data;
  let gameLogs = null;
  const games = await Game.findById(game_id);
  const logginUser = await User.findById(user_id);
  const wallet = await Wallet.findOne({
    user_id: logginUser._id,
    status: Common.ACTIVE,
  });
  let latestCashGame = await CrashGame.findOne({ status: Common.ACTIVE });
  const winGameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: logginUser._id,
    result: null,
    cashout_status: false,
  });
  if (!games || !winGameLog) {
    return {
      status: "fail",
      message: "Game or win game log not found.",
    };
  }
  if (games.alias != "crash") {
    return {
      status: "success",
      message: "Crash game not found.",
    };
  }
  let winAmount = 0;
  let winStatus = true;
  let investAmount = parseFloat(winGameLog.invest).toFixed(2);
  // let time_elapsed = (Date.now() - phase_start_time) / 1000.0;
  // current_multiplier = (1.0024 * Math.pow(1.0718, time_elapsed)).toFixed(2);
  // console.log("current_multiplier1 : ", current_multiplier);
  if (winGameLog.is_crash_game_running) {
    current_multiplier = current_multiplier;
    investAmount = parseFloat(investAmount / 2).toFixed(2);
  } else {
    investAmount = parseFloat(investAmount / 2).toFixed(2);
    current_multiplier = current_multiplier;
  }
  // console.log("current_multiplier2 : ", current_multiplier);
  if (games.invest_back == true) {
    winAmount = investAmount + investAmount * current_multiplier;
  } else {
    winAmount = investAmount * current_multiplier;
  }
  // console.log("winAmount : ", winAmount);
  const userBalance = wallet.balance + winAmount;
  winStatus = "win";
  await wallet.updateOne(
    {
      balance: userBalance.toFixed(2),
    },
    {
      new: true,
    }
  );
  const cashoutAmount = parseFloat(winGameLog.win_amount);
  const profitWinAmount = cashoutAmount - investAmount;
  //const profit = winAmount >= 0 ? winAmount : -parseInt(gameLog.invest);
  const profit =
    typeof winGameLog.win_amount !== "undefined"
      ? profitWinAmount >= 0
        ? profitWinAmount
        : 0
      : 0;
 
  const calculateWinAmount = winAmount;
  if (winGameLog.is_crash_game_running) {
    await winGameLog.updateOne({
      $set: {
        win_amount: calculateWinAmount,
        result: current_multiplier,
        win_status: true,
        profit: profit,
        crash_game_id: latestCashGame?._id,
        status: true,
        try: Common.ACTIVE,
        cashout_status: true,
        is_bot_round: false,
        is_crash_game_running: true,
      },
    });
  } else {
    await winGameLog.updateOne({
      $set: {
        win_amount: calculateWinAmount,
        fifty_percent_payout_result: current_multiplier,
        fifty_percent_win_amount: calculateWinAmount,
        win_status: true,
        profit: profit,
        crash_game_id: latestCashGame?._id,
        try: Common.ACTIVE,
        status: true,
        is_crash_game_running: true,
      },
    });
  }
  // const cashoutData = await Crash.cashoutGameLog();
  // io.sockets.emit("return_crash_cashout", cashoutData);
  const latestUserWallet = await Wallet.findOne({
    user_id: logginUser._id,
    status: Common.ACTIVE,
  });
  gameLogs = {
    game_result: winStatus,
    wallet: latestUserWallet.balance.toFixed(2),
    win_amount: winAmount.toFixed(2),
  };
  let activeCrashPlayerList = Crash.activeCrashGameList();
  io?.to("join_crash_room").emit(
    "active_crash_game_list",
    encrypt(activeCrashPlayerList)
  );

  let dailyChallenges = await Helper.dailyChallenges(logginUser);
  let weeklyChallenges = await Helper.weeklyChallenges(logginUser);

  // game logs api
  return {
    status: "success",
    data: gameLogs,
    message: "Game result Successfully",
  };
};

exports.cashoutGameLog = async (game_id) => {
  try {
    const game = await Game.findOne({ alias: "crash" });
    const crashout = await GameLog.find({
      game_id: game._id,
      cashout_status: true,
    }).populate("user_id wallet_currency_id");

    if (!crashout) {
      return {
        status: "fail",
        message: "Crash cashout not found.",
      };
    }
    return {
      status: "success",
      data: {
        crashout,
      },
      message:
        "Crash cashout retrieved successfully. Cashout status will be updated shortly.",
    };
  } catch (error) {
    return {
      status: "error",
      message: "An error occurred while fetching cashout data.",
    };
  }
};

// Update Cashout status
exports.updateCashoutStatus = async () => {
  try {
    const game = await Game.findOne({ alias: "crash" });
    const cashout = await GameLog.updateMany(
      { game_id: game._id, cashout_status: true },
      { $set: { cashout_status: false } }
    );
    if (!cashout) {
      return {
        status: "fail",
        message: "Crash cashout not found.",
      };
    }
    return {
      status: "success",
      message: "Cashout status updated.",
    };
  } catch (error) {
    return {
      status: "error",
      message: "Error updating cashout status",
    };
  }
};
// Payouts Games Result
exports.crashPreviousLists = async () => {
  let crashHistories = await CrashGame.find({ status: Common.INACTIVE })
    .sort({ createdAt: -1 })
    .limit(10);
  if (!crashHistories) {
    return {
      status: "fail",
      message: "Crash Histroy not found.",
    };
  }
  return crashHistories;
};
// latestCrashGameLog
exports.latestCrashGameLog = async () => {
  let crashHistory = await CrashGame.findOne({
    status: Common.INACTIVE,
    previous_crash: { $ne: 0 },
  }).sort({ createdAt: -1 });
  if (!crashHistory) {
    return {
      status: "fail",
      message: "Crash History not found.",
    };
  }

  return {
    status: "success",
    data: crashHistory,
    message: "Crash History retrieved successfully.",
  };
};
// Payouts Games Result
exports.changeGameStatus = async () => {
  if (betting_phase == true) {
    return {
      status: "success",
      phase: "betting_phase",
      info: phase_start_time,
    };
  } else if (game_phase == true) {
    return { status: "success", phase: "game_phase", info: phase_start_time };
  }
  return { status: "fail", phase: "no_phase", info: phase_start_time };
};


const cashout = async () => {
  try {
    const game = await Game.findOne({ alias: "crash" });
    const crashGame = await CrashGame.findOne({ status: Common.INACTIVE }).sort(
      {
        round_number: -1,
      }
    );

    if (!game || !crashGame) {
      // Handle the case where required data is not found
      console.error("Game or CrashGame not found");
      return;
    }

    const gameLogs = await GameLog.find({
      game_id: game._id,
      try: Common.ACTIVE,
    });

    if (gameLogs.length > 0) {
      await Promise.all(
        gameLogs.map(async (element) => {
          const gameLog = await GameLog.findById(element._id);
          console.log(gameLog, "gameLog");
          const user = await User.findById(gameLog.user_id);
          const boosterdata = await BoosterTransaction.findOne({User_Id:gameLog.user_id,Status:"Active"})
          if(boosterdata){
            var boosterid = await booster.findById(boosterdata.Booster_Id)
          }
          
          const walletData = await Wallet.findOne({
            user_id: user._id,
            status: true,
          });

          if (!gameLog || !user || !walletData) {
            // Handle the case where required data is not found
            console.error("GameLog, User, or WalletData not found");
            return;
          }
          const payoutMultiplier = parseFloat(gameLog.user_select).toFixed(2);
          const previousMultiplier = parseFloat(
            crashGame.previous_crash
          ).toFixed(2);
          if (previousMultiplier >= payoutMultiplier && user?.is_dummy) {
            // console.log("dummy user win case");
            let currentInvest = parseFloat(gameLog.invest);
            const calculateMultiplier = parseFloat(gameLog.user_select).toFixed(
              2
            );
            let winAmount=0;
            if(gameLog.BoosterActive==="Active"){
               winAmount = game.invest_back
              ? (currentInvest + currentInvest * calculateMultiplier*boosterid.Booster_Multiplier).toFixed(2)
              : (currentInvest * calculateMultiplier*boosterid.Booster_Multiplier).toFixed(2);
            }else{
              winAmount = game.invest_back
              ? (currentInvest + currentInvest * calculateMultiplier).toFixed(2)
              : (currentInvest * calculateMultiplier).toFixed(2);
            }
            
            await Promise.all([
              gameLog.updateOne({
                crash_game_id: crashGame._id,
                win_amount: parseFloat(winAmount),
                win_status: parseFloat(winAmount) > 0 ? true : false,
                result: crashGame?.previous_crash,
                is_crash_game_running: false,
                try: Common.INACTIVE,
                cashout_status: true,
                is_bot_round: user.is_dummy ? true : false,
                is_auto_cashout: gameLog?.is_auto_cashout
                  ? false
                  : gameLog?.is_auto_cashout,
              }),
            ]);
           
          } else {
            const updateQuery = {
              $set: {
                try: Common.INACTIVE,
                win_status: gameLog.win_amount > 0,
                result: gameLog.win_status ? gameLog.result : game_crash_value,
                crash_game_id: crashGame?._id,
                is_bot_round: user.is_dummy ? true : false,
                is_auto_cashout: gameLog?.is_auto_cashout
                  ? false
                  : gameLog?.is_auto_cashout,
              },
            };
            // Create transaction only if win_status is false and user is not dummy
            if (!gameLog.win_status && !user?.is_dummy) {
              await gameLog.updateOne(updateQuery);
             
            } else {
              await gameLog.updateOne(updateQuery);
            }
          }
        })
      );
      const activeCrashPlayerList = Crash.activeCrashGameList();
      io.to("join_crash_room").emit(
        "active_crash_game_list",
        encrypt(activeCrashPlayerList)
      );
    }
  } catch (error) {
    console.error("Error in cashout:", error);
  }
};

// crash point
checkGameCrashValue = () => {
  let crashGameData = endCrashGame.verifyCrash();
  let crashGameValue = crashGameData.gameResult;
  hash = crashGameData.crashHash;
  salt = crashGameData.salt;

  return crashGameValue;

};







let phase_start_time = Date.now();
let current_multiplier = 1.0;
const increase_per_interval = 0.01;
let betting_phase = false;
let game_phase = false;
let cashout_phase = true;
let game_crash_value = 1.01;
let sent_cashout = true;
let runBotBettingPhase = true;
let generateCrashPhaseDone = false;
let currentPhase = null;

const loopUpdate = async () => {
  if (betting_phase) {
    await updateBettingPhase();
    io?.to("join_crash_room").emit("phase", encrypt(currentPhase));
  }
  if (game_phase) {
    updateGamePhase();
    io?.to("join_crash_room").emit("phase", encrypt(currentPhase));

  }
  if (cashout_phase) {
    await updateCashoutPhase();
    io?.to("join_crash_room").emit("phase", encrypt(currentPhase));
  }


};

const updateBettingPhase = async () => {
  current_multiplier = (
    parseFloat(current_multiplier) + increase_per_interval
  ).toFixed(2);
  currentPhase = {
    status: "success",
    phase: "betting_phase",
    current_multiplier: current_multiplier,
    info: phase_start_time,
  };
  let setting = await GeneralSetting.findOne();
  if (setting?.is_bot_on && runBotBettingPhase) {
    // await Crash.runBotGame();
  }

  if (current_multiplier >= 2.08) {
    sent_cashout = false;
    betting_phase = false;
    game_phase = true;
    current_multiplier = 1.0;
    phase_start_time = Date.now();
    // clearInterval();
  }
};

const updateGamePhase = () => {
  current_multiplier = (
    parseFloat(current_multiplier) + increase_per_interval
  ).toFixed(2);
  currentPhase = {
    status: "success",
    phase: "gaming_phase",
    current_multiplier: game_crash_value == 1 ? 1 : current_multiplier,
    info: phase_start_time,
  };
  if (current_multiplier >= game_crash_value) {
    current_multiplier = 1.0;
    game_phase = false;
    cashout_phase = true;
    phase_start_time = Date.now();
    // clearInterval();
  }
};

const updateCashoutPhase = async () => {
  current_multiplier = (
    parseFloat(current_multiplier) + increase_per_interval
  ).toFixed(2);
  currentPhase = {
    status: "success",
    phase: "cashout_phase",
    current_multiplier: current_multiplier,
    info: phase_start_time,
  };

  if (!sent_cashout) {
    sent_cashout = true;
    runBotBettingPhase = true;
    activeCrashGameListData = [];
    await updateCrashGame();
    await cashout();
    await emitLatestCrashHistoryLog();
  }

  if (current_multiplier >= 1.21) {
    cashout_phase = false;
    betting_phase = true;
    current_multiplier = 1.0;
    let gameCrashValue = checkGameCrashValue();
    game_crash_value = gameCrashValue;
    console.log("game_crash_value : ", game_crash_value);
    phase_start_time = Date.now();
    await createNewCrashGame();
    // clearInterval();
  }
};

const updateCrashGame = async () => {
  let update_loop = await CrashGame.findOne({ status: true });
  if (update_loop) {
    await update_loop.updateOne({
      status: false,
      hash: hash,
      salt: salt,
      previous_crash: game_crash_value,
    });
  }
};

const emitLatestCrashHistoryLog = async () => {
  let crashHistory = await CrashGame.findOne({
    status: false,
    previous_crash: { $ne: 0 },
  }).sort({ createdAt: -1 });

  io?.to("join_crash_room").emit("return_latest_crash_history_log", {
    status: "success",
    data: crashHistory,
    message: "Crash History retrieved successfully.",
  });
};

const createNewCrashGame = async () => {
  let allCrashGame = await CrashGame.countDocuments();
  let existingCrashGame = await CrashGame.findOne({
    status: Common.ACTIVE,
    previous_crash: 0,
  });
  if (!existingCrashGame) {
    await CrashGame.create({
      status: Common.ACTIVE,
      is_betting_phase: true,
      previous_crash: game_crash_value,
      round_number: allCrashGame == 0 ? 1 : allCrashGame + 1,
    });
  }
};


const botResultCalculate = (current_multiplier) => {
  try {
    const filteredData = activeCrashGameListData.filter(
      (item) =>
        item?.is_bot_round === true &&
        item?.result === null &&
        parseFloat(item?.user_select) <= current_multiplier
    );
    // console.log("filteredData : ", filteredData.length);
    if (!filteredData.length) {
      return;
    }

    filteredData.forEach((gameLogElement) => {
      const payoutMultiplier = parseFloat(gameLogElement.user_select);
      const currentMultipliers = parseFloat(current_multiplier);
      if (currentMultipliers >= payoutMultiplier) {
        const currentInvest = parseFloat(gameLogElement.invest);
        const calculateMultiplier = parseFloat(
          gameLogElement.user_select
        ).toFixed(2);
        const winAmount = currentInvest * calculateMultiplier;
        // Update properties directly in the original array
        gameLogElement.win_amount = winAmount;
        gameLogElement.result = calculateMultiplier;

        let updateActiveCrashPlayerList = Crash.activeCrashGameList();
        // Emit the updated array to the socket
        io?.to("join_crash_room").emit(
          "active_crash_game_list",
          encrypt(updateActiveCrashPlayerList)
        );
      }
    });

    // console.log(`Processed ${filteredData.length} bot game logs`);
  } catch (error) {
    console.error("Error in botResultCalculate:", error);
  }
};

setInterval(async () => {
  const setting = await GeneralSetting.findOne();
  if (setting?.is_bot_on && game_phase) {
    botResultCalculate(current_multiplier);
  }
}, 500);
// Start the loop
const pat = setInterval(async () => {
  await loopUpdate();
}, 100);
