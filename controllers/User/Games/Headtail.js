const Game = require("../../../models/GameModel");
const GameStatus = require("../../../models/GameStatusModel");
const GameLog = require("../../../models/GameLogModel");
const User = require("../../../models/UserModel");
const Wallet = require("../../../models/Wallet");
const WalletCurrency = require("../../../models/WalletCurrencyModel");
const DailyRewardplan = require("../../../models/DailyRewardPlanModel");
const Common = require("../../../common/common");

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


exports.playGames = async (data) => {
  const { invest_amount, user_id, game_id } = data;
  if(!invest_amount|| !user_id|| !game_id){
    return {
        status: 'fail',
        message: "All fields are required",
    };
   }
  const investAmount = parseFloat(invest_amount);
  const logginUser = await User.findById(user_id);
  if (!logginUser) {
    return {
      status: "fail",
      message: "User not found.",
    };
  }
  const wallet = await Wallet.findOne({
    user_id: logginUser?._id,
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
      win_status: LOSS,
      win_amount: 0,
      status: true,
      try: Common.ACTIVE,
    });
  }
  await GameLog.create({
    user_id: logginUser._id,
    game_id: games._id,
    wallet_currency_id: walletCurrency._id,
    result: null,
    invest: investAmount,
    win_status: LOSS,
    status: FALSE,
    try: FALSE,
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

  
  // game create successfully
  return {
    status: "success",
    data: {
      balance: latestWallet.balance.toFixed(2),
    },
    message: "Game Created Successfully",
  };
};



exports.gameResults = async (data) => {

  const { game_id, user_id, user_select, invest_amount } = data;
  console.log(data,"data HeadTail");
  if(!invest_amount|| !user_id|| !game_id||!user_select){
    return {
        status: 'fail',
        message: "All fields are required",
    };
   }
  const investAmount = parseFloat(invest_amount);

  let gameLogs = null;
  const games = await Game.findById(game_id);
  const logginUser = await User.findById(user_id);
  if(!logginUser){
    return {
      status: 'fail',
      message: "User not found",
  };
  }
  const wallet = await Wallet.findOne({
    user_id: logginUser?._id,
    status: Common.ACTIVE,
  });
  const walletCurrency = await WalletCurrency.findById(
    wallet?.wallet_currency_id
  );
  if (investAmount > 0) {
    const gameSelects = ["head", "tail"];
    if (!gameSelects.includes(user_select)) {
      return {
        status: "fail",
        message: "Plz select user game head or tail selection.",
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
  }
  const walletcurrency = await WalletCurrency.findOne({ code: "USDT" });
  const minAmount = await DailyRewardplan.findOne({
    wallet_currency_id: walletcurrency?._id,
  });

  const checkGameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: logginUser._id,
    try: Common.INACTIVE,
  });
  if (!checkGameLog) {
    await GameLog.create({
      user_id: logginUser._id,
      game_id: games._id,
      wallet_currency_id: walletCurrency._id,
      result: null,
      invest: investAmount,
      win_status: LOSS,
      status: FALSE,
      try: FALSE,
    })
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

  
  
   
  }

   const winGameLog = await GameLog.findOne({
    game_id: games._id,
    user_id: logginUser._id,
    try: Common.INACTIVE,
  });
  let gameStatus = null;
  let gameResult = null;
  if (!games || !winGameLog) {
    return {
      status: "fail",
      message: "Game or win game log not found.",
    };
  }

  if (games.alias == "head-tail") {
    const finalWallet = await Wallet.findOne({
      user_id: user_id,
      status: Common.ACTIVE,
    });

    let random = Math.floor(Math.random() * 2);
    let gameResultStatus = null;
    // game probable_win
    if (games.probable_win === 100) {
      gameResult = user_select;
      gameStatus = WIN;
      gameResultStatus = "win";
    } else {
      gameResult = random ? "head" : "tail";
      if (gameResult == user_select) {
        gameStatus = WIN;
        gameResultStatus = "win";
      } else {
        gameStatus = LOSS;
        gameResultStatus = "loss";
      }
    }
    // Update series and win_status for subsequent games
    let series = winGameLog.series + 1;
    let gamesData = winGameLog.data ? winGameLog.data : [];
    gamesData.push(gameResult);
    let userSelectData = winGameLog.user_select
      ? winGameLog.user_select + "," + user_select
      : user_select;
    let gameResultData =
      winGameLog.result != null
        ? winGameLog.result + "," + gameResult
        : gameResult;
    if (gameStatus === WIN) {
      let multiply = 0;
      if (winGameLog.series === 0) {
        multiply = games.multiply;
      } else {
        multiply = winGameLog.multiply * 2;
      }
      let calculateMultiply = parseFloat(multiply).toFixed(2);
      let winAmount = winGameLog.invest * calculateMultiply;
      let maxProfit = parseFloat(games.max_profit);
      if (winAmount >= maxProfit) {
        winAmount = games.max_profit;
        await winGameLog.updateOne({
          win_amount: winAmount,
          result: gameResultData,
          user_select: userSelectData,
          series: series,
          multiply: calculateMultiply,
          win_status: WIN,
          data: gamesData,
          try: Common.INACTIVE,
          cashout_status: false,
        });
        await this.cashout({
          game_id: games._id,
          user_id: logginUser._id,
        });
        const updatedWallet = await Wallet.findOne({
          user_id: logginUser._id,
          status: Common.ACTIVE,
        });
        // let dailyChallenges = await Helper.dailyChallenges(logginUser);
        // let weeklyChallenges = await Helper.weeklyChallenges(logginUser);
        return {
          status: "success",
          data: {
            balance: updatedWallet.balance.toFixed(2),
            game_result: gameResultStatus,
            user_select: user_select,
            win_amount: gameStatus === WIN ? winAmount : 0,
            server_result: gameResult,
            series: series,
            data: gamesData,
            multiply: calculateMultiply,
          },
          message: "You have reached maximum profit limit",
        };
      }

      // let dailyChallenges = await Helper.dailyChallenges(logginUser);
      // let weeklyChallenges = await Helper.weeklyChallenges(logginUser);
      await winGameLog.updateOne({
        win_amount: winAmount,
        result: gameResultData,
        user_select: userSelectData,
        series: series,
        multiply: calculateMultiply,
        win_status: WIN,
        data: gamesData,
        try: Common.INACTIVE,
        cashout_status: false,
      });
      gameLogs = {
        game_result: gameResultStatus,
        user_select: userSelectData,
        win_amount: gameStatus === WIN ? winAmount : 0,
        post_balance: finalWallet.balance,
        server_result: gameResult,
        series: series,
        data: gamesData,
        multiply: calculateMultiply,
      };
      console.log('done4')
      return {
        status: "success",
        data: gameLogs,
        message: "Game result retrieved successfully",
      };
    } else {
      await winGameLog.updateOne({
        win_amount: 0,
        win_status: LOSS,
        multiply: 0,
        status: Common.ACTIVE,
        series: series,
        result: gameResultData,
        user_select: userSelectData,
        data: gamesData,
        try: Common.ACTIVE,
        cashout_status: true,
      });
      
      gameLogs = {
        game_result: gameResultStatus,
        user_select: userSelectData,
        win_amount: 0,
        post_balance: finalWallet.balance,
        server_result: gameResult,
        series: series,
        data: gamesData,
        multiply: 0,
      };
      return {
        status: "success",
        data: gameLogs,
        message: "Game result retrieved successfully",
      };
    }
  }

  // If the alias is not 'head-tail'
  return {
    status: "fail",
    message: "Invalid game alias.",
  };
};

// cashout
exports.cashout = async (data) => {
  const { user_id, game_id } = data;
  const logginUser = await User.findById(user_id);
  const games = await Game.findById(game_id);
  const wallet = await Wallet.findOne({
    user_id: logginUser._id,
    status: Common.ACTIVE,
  });
  const walletCurrency = await Wallet.findById(wallet.wallet_currency_id);
  const gamelog = await GameLog.findOne({
    user_id: logginUser._id,
    game_id: game_id,
    try: Common.INACTIVE,
  });
  if (!wallet) {
    return {
      status: "fail",
      message: "Wallet no found.",
    };
  }
  if (!gamelog) {
    return {
      status: "fail",
      message: "Gamelog no found.",
    };
  }
  if (gamelog.win_status === true) {
    const userBalance = wallet.balance + gamelog.win_amount;
    await wallet.updateOne({
      balance: parseFloat(userBalance).toFixed(2),
    });
    
    await gamelog.updateOne({
      $set: {
        win_amount: gamelog.win_amount,
        win_status: Common.WIN,
        status: Common.ACTIVE,
        try: Common.ACTIVE,
        cashout_status: true,
      },
    });
    // Fetch the updated wallet information after the update
    const updatedWallet = await Wallet.findOne({
      user_id: logginUser._id,
      status: Common.ACTIVE,
    });

    // let dailyChallenges = await Helper.dailyChallenges(logginUser);
    // let weeklyChallenges = await Helper.weeklyChallenges(logginUser);

    return {
      status: "success",
      data: {
        balance: updatedWallet.balance.toFixed(2),
      },
      message: "CashOut Successful",
    };
  } else {
    await gamelog.updateOne({
      $set: {
        try: Common.ACTIVE,
      },
    });
    // If the game's win_status is not true, simply return the current balance without updating it
    return {
      status: "success",
      data: {
        balance: wallet.balance.toFixed(2),
      },
      message: "No win amount to cashout.",
    };
  }
};

// play head and tails games
exports.playExsitingHeadTailGames = async (data) => {
  const { user_id, game_id } = data;
  const logginUser = await User.findById(user_id);
  const game = await Game.findById(game_id);
  if (!game) {
    return {
      status: "fail",
      message: "Game not found.",
    };
  }
  const checkGameLog = await GameLog.findOne({
    user_id: logginUser?._id,
    game_id: game._id,
    try: Common.INACTIVE,
  });
  if (!checkGameLog) {
    return {
      status: "success",
      data: {
        gameLog: null,
      },
      message: "Head and tail game retrived successfully",
    };
  }
  return {
    status: "success",
    data: {
      gameLog: checkGameLog,
    },
    message: "Head and tail game retrived successfully.",
  };
};
