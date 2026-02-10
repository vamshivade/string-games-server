const Game = require('../../../../models/GameModel');
const GameLog = require('../../../../models/GameLogModel');
const booster = require('../../../../models/Booster');
const GameStatus = require('../../../../models/GameStatusModel');
const User = require('../../../../models/UserModel');
const Wallet = require('../../../../models/Wallet');
const WalletCurrency = require('../../../../models/WalletCurrencyModel');
const DailyRewardplan = require("../../../../models/DailyRewardPlanModel");
const Common = require('../../../../common/common');
const Limbo = require('../../../../controllers/User/Games/Limbo/Limbo');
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

// play limbo games
exports.playLimboGames = async (data) => {
    const { user_id, invest_amount, game_result_number, game_id,booster_status} = data;
    console.log(data,"data Limbo");
   if(!user_id|| !invest_amount|| !game_result_number|| !game_id ||!booster_status){
    return {
        status: 'fail',
        message: "All fields are required",
    };
   }
    const investAmount = parseFloat(invest_amount);
    const gameResultNumber = parseFloat(game_result_number);
    const logginUser = await User.findById(user_id);
    if(!logginUser){
        return {
            status: 'fail',
            message: "User not found.",
        }; 
    }
    const games = await Game.findById(game_id);
    if (!games) {
        return {
            status: 'fail',
            message: "Game not found.",
        };
    }
    const wallet = await Wallet.findOne({ user_id: logginUser._id, status: Common.ACTIVE });
    const walletCurrency = await WalletCurrency.findById(wallet.wallet_currency_id);
  
   
    if (investAmount < games.min_limit) {
        return {
            status: 'fail',
            message: "You have minimum game limit required",
        };
    }
    if (investAmount > games.max_limit) {
        return {
            status: 'fail',
            message: "You have maximum game limit required",
        };
    }
    if (investAmount > wallet.balance) {
        return {
            status: 'fail',
            message: "Opps! You have no sufficient balance.",
        };
    }
    const checkGameLog = await GameLog.findOne({
        'game_id': games._id,
        'user_id': logginUser._id,
        'result': null
    });
    if (checkGameLog) {
        await checkGameLog.updateOne({
            $set: {
                win_amount: 0,
                'BoosterActive': booster_status,
                result: gameResultNumber,
                win_status: LOSS,
                status: true
            }
        });
        // return {
        //     status: 'fail',
        //     message: "Opps! Game is already running",
        // });
    }
    const gameLog = await GameLog.create({
        'user_id': logginUser._id,
        'wallet_currency_id': walletCurrency._id,
        'game_id': games._id,
        'user_select': gameResultNumber,
        'result': null,
        'invest': investAmount,
        'BoosterActive': booster_status,
        'win_status': LOSS,
        'status': FALSE,
    });
    const gameStatus = await GameStatus.findOne({ game_id: games._id });
    if(!gameStatus){
        return {
            status: 'fail',
            message: "GameStatus not found.",
        };
    }
   
      const total_invest = parseFloat(gameStatus.count_total_invest) + parseFloat(invest_amount);
    
      const updateGameStatus = await GameStatus.findByIdAndUpdate(
        gameStatus._id,
        { $inc: { count_total_play: 1 }, $set: { count_total_invest: total_invest } },
        { new: true }
      );
    
    
    let balance  = 0;
   
        balance = wallet.balance - investAmount;
        await wallet.updateOne({
            balance: balance
        }, {
            new: true,
        });
    
    // const latestWalletBalance = await Wallet.findOne({ user_id: logginUser._id, status: Common.ACTIVE });
    const latestWallet = await Wallet.findOne({
        user_id: user_id,
        status: Common.ACTIVE,
      });
      




  const currentDate = new Date(); // Get the current date
  const walletcurrency = await WalletCurrency.findOne({ code: "USDT" });
  const minAmount = await DailyRewardplan.findOne({
    wallet_currency_id: walletcurrency?._id,
  });

    return {
        status: 'success',
        data: {
            balance: latestWallet.balance.toFixed(2),
        },
        message: "Game Created Successfully",
    };

};


// Payouts Games Result
exports.limboGameResults = async (data) => {
    const {
        game_id,
        user_id,
        Booster_Id
    } = data;
    let gameLogs = null;
    const games = await Game.findById(game_id);
    const logginUser = await User.findById(user_id);
    const wallet = await Wallet.findOne({ user_id: logginUser._id, status: Common.ACTIVE });
    const winGameLog = await GameLog.findOne({
        'game_id': games._id,
        'user_id': logginUser._id,
        'result': null
    });
    if (!games || !winGameLog) {
        return {
            status: 'fail',
            message: "Game or win game log not found.",
        };
    }
    if (games.alias != 'limbo') {
        return {
            status: 'success',
            message: "Limbo game not found.",
        };
    }
    // let bankRoll = await BankRoll.findOne({
    //     game_id: games?._id
    //  });
    // let bankRollAmount = bankRoll?.amount;
    // let eachPlayerBankRollAmount = (bankRollAmount * 0.75) / 100;
    let winStatus = null;
    const number = Limbo.verifyCrash();
    let result_number = number.gameResult;
    let tempWinAmount = 0;
    if (games.invest_back == true) {
        tempWinAmount = winGameLog.invest + (winGameLog.invest * parseFloat(winGameLog.user_select));
    } else {
        tempWinAmount = winGameLog.invest * parseFloat(winGameLog.user_select);
    }
    // if (tempWinAmount >= eachPlayerBankRollAmount) {
    //     if (winGameLog.user_select <= result_number) {
    //         result_number = winGameLog.user_select - 0.5;
    //     }
    // }
    //GameService.createReferralHistroy(logginUser);
    let winAmount = 0;
    const  userSelectNumber = parseFloat(winGameLog.user_select).toFixed(2); 
    if (userSelectNumber <= result_number) {
        if(winGameLog.BoosterActive === "Active"){
            const boosterdata = await booster.findById(Booster_Id)
            if (games.invest_back == true) {
                winAmount = winGameLog.invest + (winGameLog.invest * parseFloat(winGameLog.user_select))*boosterdata.Booster_Multiplier;
            } else {
                winAmount = winGameLog.invest * parseFloat(winGameLog.user_select)*boosterdata.Booster_Multiplier;
            }
        }else{
            if (games.invest_back == true) {
                winAmount = winGameLog.invest + (winGameLog.invest * parseFloat(winGameLog.user_select));
            } else {
                winAmount = winGameLog.invest * parseFloat(winGameLog.user_select);
            }
        }
        const userBalance = (wallet.balance + winAmount);
        winStatus = "win";
        await wallet.updateOne({
            balance: userBalance.toFixed(2)
        }, {
            new: true
        });
   

       
        await winGameLog.updateOne({
            $set: {
                win_amount: winAmount,
                result: result_number,
                win_status: true,
                status: true
            }
        });
    } else {
        winStatus = "loss";
        winAmount = 0;
        await winGameLog.updateOne({
            $set: {
                win_amount: 0,
                result: result_number,
                win_status: false,
                status: true
            }
        });
       
    }
    const latestWalletBalance = await Wallet.findOne({ user_id: logginUser._id, status: Common.ACTIVE });
    gameLogs = {
        result_number: result_number,
        game_result: winStatus,
        wallet: latestWalletBalance.balance.toFixed(2),
        win_amount: winAmount,
    };

  // game logs api
    return {
        status: 'success',
        data: gameLogs,
        message: "Game result Successfully",
    };
};