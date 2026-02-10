const Game = require('../../../models/GameModel');
const GameLog = require('../../../models/GameLogModel');
const GameStatus = require('../../../models/GameStatusModel');
const User = require('../../../models/UserModel');
const Wallet = require('../../../models/Wallet');
const WalletCurrency = require('../../../models/WalletCurrencyModel');
const Common = require('../../../common/common');
const WIN = true;
const LOSS = false;
const FALSE = false;
// play high low games
exports.playHighLowGames = async (data) => {
    const {
        user_game_select,
        first_random_number,
        invest_amount,
        game_id,
        user_id
    } = data;
    if (!user_game_select || !first_random_number || !invest_amount || !user_id || !game_id) {
        return {
            status: 'fail',
            message: "All fields are required",
        };
    }
    let investAmount = parseFloat(invest_amount);
    const logginUser = await User.findById(user_id);
    if (!logginUser) {
        return {
            status: 'fail',
            message: "User not found",
        };
    }
    const games = await Game.findById(game_id);
    const wallet = await Wallet.findOne({ user_id: logginUser._id, status: Common.ACTIVE });
    const walletCurrency = await WalletCurrency.fin
    if (!games) {
        return {
            status: 'fail',
            message: "Game not found.",
        };
    }
    if (games.alias == 'high-low') {
        const gameSelects = ["even", "odd", "equal", "lt", "gt"];
        if (!gameSelects.includes(user_game_select)) {
            return {
                status: 'fail',
                message: "Please choose a condition first.",
            };
        }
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
            let random = Math.floor(Math.random() * 100);
            await checkGameLog.updateOne({
                'user_select': user_game_select,
                'result': random,
                'win_status': LOSS,
                'win_amount': 0,
                'status': true,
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
            'user_select': user_game_select,
            'result': null,
            'invest': investAmount,
            'win_status': LOSS,
            'status': FALSE,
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
        if (walletCurrency.code === 'USDT') {
                balance = wallet.balance - investAmount;
                await wallet.updateOne({
                    balance: balance
                }, {
                    new: true,
                });
          
        } else {
            balance = wallet.balance - investAmount;
            await wallet.updateOne({
                balance: balance
            }, {
                new: true,
            });
        }
        
        const latestWallet = await Wallet.findOne({
            user_id: user_id,
            status: Common.ACTIVE,
        });

    
        const roundData = games.data;
        var kArray = Object.keys(roundData);
        var vArray = Object.values(roundData);
        var vIndex = kArray.indexOf(user_game_select);
        let winAmount = 0
        if (games.invest_back == true) {
            winAmount = investAmount + parseFloat(investAmount * vArray[vIndex]);
        } else {
            winAmount = parseFloat(investAmount * vArray[vIndex]);
        }
        let random = Math.floor(
            Math.random() * (100 - 1) + 1
        );
        const winGameLog = await GameLog.findOne({
            'game_id': games._id,
            'user_id': logginUser._id,
            'result': null
        });
        let win_status = null;
        let userSymbol = null;
        if (user_game_select == 'even') {
            userSymbol = 'even';
            let firstEvenNumber = first_random_number % 2 == 0;
            let secondEvenNumber = random % 2 == 0;
            if (firstEvenNumber == true && secondEvenNumber == true) {
                win_status = 'win';
            } else if (firstEvenNumber == false && secondEvenNumber == true) {
                win_status = 'win';
            } else {
                win_status = 'loss';
            }
        } else if (user_game_select == 'odd') {
            userSymbol = 'odd';
            let firstOddNumber = first_random_number % 2 == 1;
            let secondOddNumber = random % 2 == 1;
            if (firstOddNumber == true && secondOddNumber == true) {
                win_status = 'win';
            } else if (firstOddNumber == false && secondOddNumber == true) {
                win_status = 'win';
            } else {
                win_status = 'loss';
            }
        } else if (user_game_select == 'lt') {
            userSymbol = '<';
            if (first_random_number < random) {
                win_status = 'loss';
            } else {
                win_status = 'win';
            }
        } else if (user_game_select == 'gt') {
            userSymbol = '>';
            if (first_random_number > random) {
                win_status = 'loss';
            } else {
                win_status = 'win';
            }
        } else if (user_game_select == 'equal') {
            userSymbol = '=';
            if (first_random_number == random) {
                win_status = 'win';
            } else {
                win_status = 'loss';
            }
        }
        
        //GameService.createReferralHistroy(logginUser);
        if (win_status == 'win' || win_status == 'Win') {
            const latestWallet = await Wallet.findOne({ user_id: logginUser._id, status: Common.ACTIVE });
            const userBalance = parseFloat(latestWallet.balance + winAmount);
            await wallet.updateOne({
                balance: userBalance.toFixed(2)
            }, {
                new: true
            });

            
            await winGameLog.updateOne({
                'user_select': userSymbol,
                'result': random,
                'win_amount': winAmount.toFixed(2),
                'win_status': WIN,
                'status': true,
            });
            const latestUserWallet = await Wallet.findOne({ user_id: logginUser._id, status: Common.ACTIVE });
            let latestUserBalance = latestUserWallet.balance;
            return {
                status: 'success',
                data: {
                    win_status: win_status,
                    win_amount: winAmount.toFixed(2),
                    second_random_number: random,
                    user_before_balance: latestWallet.balance,
                    balance: latestUserBalance.toFixed(2),
                },
                message: "High Low Game Created Successfully",
            };
        } else {
            const latestUserWallet = await Wallet.findOne({ user_id: logginUser._id, status: Common.ACTIVE });
            await winGameLog.updateOne({
                'user_select': userSymbol,
                'result': random,
                'win_status': LOSS,
                'win_amount': 0,
                'status': true,
            });
           
            const latestWallet = await Wallet.findOne({ user_id: logginUser._id, status: Common.ACTIVE });
            let latestUserBalance = latestWallet.balance;
            return {
                status: 'success',
                data: {
                    win_status: win_status,
                    win_amount: 0,
                    second_random_number: random,
                    user_before_balance: latestWallet.balance,
                    balance: latestUserBalance.toFixed(2),
                },
                message: "High Low Game Created Successfully",
            };
        }
        // send response to high-low game api
    } else {
        return {
            status: 'fail',
            message: "Please select high and low game not found.",
        };
    }
};
