const GameLog = require("../../../../models/GameLogModel");
const User = require("../../../../models/UserModel");

// High roller Data {game_id}
exports.crashHighRollersResults = async (req, res, next) => {
  try {
    const user = req.user;
    const loginUser = await User.findById(user._id);

    const gameId = req.params.id;

    // Fetch game log data
    const gameLog = await GameLog.find({ game_id: gameId }).populate('user_id game_id wallet_currency_id').limit(10).sort({createdAt: -1});

    // Filter the game log data to include only entries where multiplied_value matches win_amount
    const filteredGameLog = gameLog.filter((log) => log.invest * log.user_select <= log.win_amount);

    res.status(200).json({
      status: "success",
      data: filteredGameLog,
      message: "High Roller GameLog found successfully",
    });
  } catch (error) {
    next(error);
  }
};

//rare Wins {game_id}
exports.RareWinsResults = async (req, res, next) => {
  try {
    const user = req.user;
    const loginUser = await User.findById(user._id);

    const gameId = req.params.id;

    // Fetch game log data
    const gameLog = await GameLog.find({ game_id: gameId }).populate('user_id game_id wallet_currency_id').limit(10).sort({createdAt: -1});

    // Filter the game log data to include only entries where multiplied_value matches win_amount
    const filteredGameLog = gameLog.filter((log) => log.invest * log.user_select === log.win_amount);

    res.status(200).json({
      status: "success",
      data: filteredGameLog,
      message: "Rare Wins GameLog found successfully",
    });
  } catch (error) {
    next(error);
  }
};


// Crash High roller Data {dashboard}
exports.allHighRollersResults = async (req, res, next) => {
  try {
    const user = req.user;
    const loginUser = await User.findById(user._id);

    const gameLog = await GameLog.find().populate('user_id game_id wallet_currency_id').limit(10).sort({createdAt: -1});

    const filteredGameLog = gameLog.filter((log) => log.invest * log.user_select <= log.win_amount);

    res.status(200).json({
      status: "success",
      data: filteredGameLog,
      message: "Get All High Roller GameLog found successfully",
    });
  } catch (error) {
    next(error);
  }
};

// rare wins {dashboard}
exports.allRareWinsResults = async (req, res, next) => {
  try {
    const user = req.user;
    const loginUser = await User.findById(user._id);

    const gameLog = await GameLog.find().populate('user_id game_id wallet_currency_id').limit(10).sort({createdAt: -1});

    const filteredGameLog = gameLog.filter((log) => log.invest * log.user_select === log.win_amount);

    res.status(200).json({
      status: "success",
      data: filteredGameLog,
      message: "Rare Wins GameLog found successfully",
    });
  } catch (error) {
    next(error);
  }
};
