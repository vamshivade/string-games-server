const crypto = require("crypto");
const fetch = require("node-fetch");
const { promisify } = require("util");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const sharp = require("sharp");
const browser = require("browser-detect");
const clientIp = require("client-ip");
const path = require("path");
const speakeasy = require("speakeasy");
const fs = require("fs");
const User = require("./../../../models/UserModel");
const catchAsync = require("./../../../utils/CatchSync");
const AppError = require("./../../../utils/ApiError");
const GameLog = require("./../../../models/GameLogModel");
const Helpers = require("./../../../utils/Helper");
const Currency = require("./../../../models/CurrencyModel");
const LoginHistroy = require("./../../../models/LoginHistroyModel");
const GeneralSetting = require("./../../../models/GeneralSettingModel");
const ReferralHistroy = require("./../../../models/ReferralHistroy");
const Wallet = require("../../../models/Wallet");
const WalletCurrencyModel = require("../../../models/WalletCurrencyModel");
const Admin = require("./../../../models/AdminModel");
const adminNotification = require("./../../../models/AdminNotification");
const Common = require("../../../common/common");
const { ObjectId } = require("mongodb");
const { addMinutes, startOfDay, endOfDay } = require("date-fns");
const Game = require("../../../models/GameModel");
const UserTasks = require("../../../models/UserTasksModel");
const DailyChallenge = require("../../../models/TaskModel");
const DailySpinRewardHistory = require("../../../models/DailyRewardHistoryModel");
const WeeklyLeaderboard = require("../../../models/Leaderboard");
const LeaderboardSetting = require("../../../models/LeaderboardSetting");
const Token = require("../../../models/TokenModel");
const AdsReward = require("../../../models/AdsRewardhistorymodel");
const GeneralSettingModel = require("../../../models/GeneralSettingModel");
const GameStatus = require("../../../models/GameStatusModel");
const { PublicKey } = require("@solana/web3.js");
const Banner = require("../../../models/BannerModel");
const APIFeatures = require("../../../utils/ApiFeature");
const DailyRewardplan = require('../../../models/DailyRewardPlanModel');
const AdsrewardHistory = require('../../../models/AdsRewardhistorymodel');

const multerStorage = multer.memoryStorage();
const WIN = true;
const LOSS = false;
const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(new AppError("Not an image! Please upload only images.", 400), false);
  }
};
const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});
exports.uploadUserPhoto = upload.single("image");
exports.resizeUserPhoto = catchAsync(async (req, res, next) => {
  if (!req.file) return next();
  const mimetype = req.file.mimetype;
  const imageType = mimetype.split("/");
  req.file.image = `user-${Date.now()}.` + imageType[1];
  await sharp(req.file.buffer).toFile(`public/img/users/${req.file.image}`);
  next();
});

const signToken = (id) => {
  return jwt.sign(
    {
      id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN,
    }
  );
};

const createSendToken = (user, statusCode, req, res,message) => {
  const token = signToken(user._id);
  res.cookie("jwt", token, {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: req.secure || req.headers["x-forwarded-proto"] === "https",
  });

  // Remove password from output
  user.password = undefined;
  res.status(statusCode).json({
    status: "success",
    token,
    data: {
      user,
    },
    message: message,
  });
};

const generateLoginUserToken = (user, req, res) => {
  const token = signToken(user._id);
  res.cookie("jwt", token, {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: req.secure || req.headers["x-forwarded-proto"] === "https",
  });
  // Remove password from output
  user.password = undefined;
  return token;
};

exports.getMe = (req, res, next) => {
  req.params.id = req.user._id;
  next();
};

exports.Signup =  catchAsync(async (req, res, next) => {

 
  const {data} = req.body
    if(!data){
      return res.status(422).json({
        status: "fail",
        message: "data is required.",
      });
    }
    const currentTime = new Date();
  
    const newTime = new Date(currentTime.getTime() + 24 * 60 * 60 * 1000); // Add 24 hours in milliseconds
  
    const formattedDate = currentTime.toISOString().split("T")[0];
    const timeString = currentTime.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    });
  
    const pastDate = new Date(currentTime);
    pastDate.setDate(currentTime.getDate() + 16);
    const EndDate = pastDate.toISOString().split("T")[0];
  
    const changeDate = new Date(currentTime);
    changeDate.setDate(currentTime.getDate() + 17);
    const nextDate = changeDate.toISOString().split("T")[0];
  
    const WeekDates = new Date(currentTime);
    WeekDates.setDate(currentTime.getDate() + 8);
    const weekDate = WeekDates.toISOString().split("T")[0];
    
    if (data.referrerChatId) {
      const referralUser = await User.findOne({ chatId: data.referrerChatId });
      console.log(referralUser,"referralUser");
      
      if (!referralUser) {
        console.error({
          status: "fail",
          message: "Invalid referral chatId.",
        })
  
      }
  
      const generalSetting = await GeneralSetting.findOne();
      const referral_user_number = generalSetting.referral_user_number;
      const referral_amount = generalSetting.referral_amount;
  
      const userReferralCount = await User.countDocuments({
        referral_by: referralUser._id,
      });
      console.log(userReferralCount,"userReferralCount");
      
  
      if (userReferralCount >= referral_user_number) {
        return res.status(422).json({
          status: "fail",
          message: "Referral Limit is already complete.",
        });
      }
  
      const newUser = await User.create({
        chatId: data.chatId,
        image: data.profilePic,
        username:data.userName,
        last_login_date: currentTime,
        reward_end_date: EndDate,
        reward_next_date: nextDate,
        weekly_challenges_start_date: formattedDate,
        weekly_challenges_end_date: weekDate,
        same_day_login: false,
        is_reward: true,
        is_spin: false,
        reward_start_date: formattedDate,
        daily_spin_time: currentTime,
        after_24h_spin_time: currentTime,
        daily_spin_date: formattedDate,
        bonzi_daily_spin_time: currentTime,
        after_24h_bonzi_spin_time: currentTime,
        bonzi_daily_spin_date: formattedDate,
        verifiedOtpExpired: addMinutes(new Date(), 5),
        wallet: 10000,
        referral_by: referralUser ? referralUser?._id : null,
        is_front_site: true,
        // response: emailResult,
      });
  
      const checkUser = await User.findOne({
        chatId: data.chatId,
      });
      console.log(checkUser,"checkUser");
      
  
      const walletCurrency = await WalletCurrencyModel.findOne({ code: "USDT" });
      const wallet = await Wallet.findOne({
        user_id: referralUser._id,
        wallet_currency_id: walletCurrency?._id,
      });
      const referralHistories = await ReferralHistroy.find({
        user_id: referralUser._id,
      });
      console.log(referralHistories,"referralHistories");
      
  
      const checkReferralHistory = await ReferralHistroy.findOne({
        refer_id: checkUser._id,
      });
      console.log(checkReferralHistory,"checkReferralHistory");
      
      if (!checkReferralHistory) {
        let referralUserBalance =
          wallet.balance + generalSetting.referral_amount;
  
        const walletBalance = await wallet.updateOne({
          balance: referralUserBalance,
        });
        await ReferralHistroy.create({
          user_id: referralUser._id,
          wallet_currency_id: walletCurrency?._id,
          refer_id: checkUser._id,
          amount: generalSetting.referral_amount,
        });
  
      }
  
  
      const userReferralFind = await User.countDocuments({
        referral_by: referralUser._id,
      });
  
      if (userReferralFind != referral_user_number) {
        const findWallet = await Wallet.findOne({
          user_id: referralUser._id,
  
        });
        const wallet = await Helpers.createWallet(checkUser._id);
  
  
      }
    createSendToken(checkUser, 200, req, res, "Signup Successful");
    } else {
      const newUser = await User.create({
        
        chatId: data.chatId,
        image: data.profilePic,
        username:data.userName,
        last_login_date: currentTime,
        reward_end_date: EndDate,
        reward_next_date: nextDate,
        weekly_challenges_start_date: formattedDate,
        weekly_challenges_end_date: weekDate,
        same_day_login: false,
        is_reward: true,
        is_spin: false,
        reward_start_date: formattedDate,
        daily_spin_time: currentTime,
        after_24h_spin_time: currentTime,
        daily_spin_date: formattedDate,
        bonzi_daily_spin_time: currentTime,
        after_24h_bonzi_spin_time: currentTime,
        bonzi_daily_spin_date: formattedDate,
        verifiedOtpExpired: addMinutes(new Date(), 5),
        wallet: 10000,
        referral_by: null,
        is_front_site: true,
  
        // response: emailResult,
      });
  
      const checkUser = await User.findOne({
        chatId:data.chatId,
      });
      
      const wallet = await Helpers.createWallet(checkUser._id);
    createSendToken(checkUser, 200, req, res, "Signup Successful");
    }
  
  
  // return res.status(200).json("User Registered Successfully");
  });
// Login API
exports.login = catchAsync(async (req, res, next) => {
  const { chatId } = req.body;
  const currentTime = new Date();
  // 1) Check if username or email and password exist
  if (!chatId) {
    return res.status(422).json({
      status: "fail",
      message: "Please Enter chatId",
    });
  }
  // 2) Check if user exists && password is correct
  const user = await User.findOne({
    chatId: chatId,
  });
  if (!user) {
    return res.status(422).json({
      status: "fail",
      message: "Invalid chatId.",
    });
  }

  if (!user.status) {
    return res.status(422).json({
      status: "fail",
      message: "Your account is locked. please contact your administrator.",
    });
  }
  const ipAddress = clientIp(req);

  const result = browser(req.headers["user-agent"]);
  await LoginHistroy.create({
    user_id: user._id,
    browser: result?.name,
    ip_address: ipAddress,
    app_type: result?.mobile ? "Android" : "Web",
  });
  const userFind = await user.updateOne({
    last_login_date: currentTime,
  });

  // 3) If everything ok, send token to client
  createSendToken(user, 200, req, res, "Login Successful");
});

exports.authCallback = catchAsync(async (req, res, next) => {
  // Verify the Facebook access token here uf the Facebook Graph API
  const { name, email, id, type, username } = req.body;
  const currentTime = new Date();

  const newTime = new Date(currentTime.getTime() + 24 * 60 * 60 * 1000); // Add 24 hours in milliseconds

  const formattedDate = currentTime.toISOString().split("T")[0];
  const timeString = currentTime.toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  });

  const pastDate = new Date(currentTime);
  pastDate.setDate(currentTime.getDate() + 16);
  const EndDate = pastDate.toISOString().split("T")[0];

  const changeDate = new Date(currentTime);
  changeDate.setDate(currentTime.getDate() + 17);
  const nextDate = changeDate.toISOString().split("T")[0];

  const WeekDates = new Date(currentTime);
  WeekDates.setDate(currentTime.getDate() + 8);
  const weekDate = WeekDates.toISOString().split("T")[0];
  if (email) {
    let user = await User.findOne({ email: email });
    if (user) {
      // check wallet or again create wallet
      const checkWallets = await Wallet.countDocuments({
        user_id: user?._id,
      });
      if (checkWallets == 0) {
        await Helpers.createWallet(user.email, user._id);
      }
      if (user?.social_id == null) {
        await user.updateOne({
          email_verify: true,
          social_id: id,
          social_type: type,
        });
      }

      let result = browser(req.headers["user-agent"]);
      let ipAddress = clientIp(req);
      await LoginHistroy.create({
        user_id: user._id,
        browser: result?.name,
        ip_address: ipAddress,
        app_type: result?.mobile ? "Android" : "Web",
      });
      createSendToken(user, 200, req, res);
    } else {
      const ipAddress = clientIp(req);
      const userName = makeid(10);
      const referralCode = await Helpers.generateReferralCode();
      const newUser = await User.create({
        first_name: name ?? null,
        username: username ? username : userName,
        email_verify: true,
        email: email,
        image: null,
        password: null,
        confirm_password: null,
        social_id: id,
        social_type: type,
        referral_code: referralCode,
        wallet: 0,
        last_login_date: currentTime,
        reward_start_date: formattedDate,
        reward_end_date: EndDate,
        reward_next_date: nextDate,
        weekly_challenges_start_date: formattedDate,
        weekly_challenges_end_date: weekDate,
        same_day_login: false,
        is_reward: true,
        is_spin: false,
        daily_spin_time: currentTime,
        after_24h_spin_time: currentTime,
        daily_spin_date: formattedDate,
        bonzi_daily_spin_time: currentTime,
        after_24h_bonzi_spin_time: currentTime,
        bonzi_daily_spin_date: formattedDate,
        is_front_site: true,
        ip_address: ipAddress,
      });
      await Helpers.createWallet(newUser.email, newUser._id);

      const admin = await Admin.findOne({ username: "admin" });
      await adminNotification.create({
        admin_id: admin._id,
        user_id: newUser._id,
        title: "New User Account Registered",
        notification_type: "user_register",
      });

      const allWalletCurrency = await WalletCurrencyModel.find({
        code: { $ne: "USDT" },
      });

      await Promise.all(
        allWalletCurrency?.map(async (currency) => {
          await Wallet.create({
            user_id: newUser._id,
            wallet_currency_id: currency._id,
            balance: 0,
            status: false,
          });
        })
      );

      let result = browser(req.headers["user-agent"]);
      await LoginHistroy.create({
        user_id: newUser._id,
        browser: result?.name,
        ip_address: ipAddress,
        app_type: result?.mobile ? "Android" : "Web",
      });
      createSendToken(newUser, 200, req, res);
    }
  } else {
    let user = await User.findOne({
      $or: [
        {
          social_id: id,
        },
      ],
    });
    const userName = makeid(10);
    if (user) {
      // check wallet or again create wallet
      const checkWallets = await Wallet.countDocuments({
        user_id: user?._id,
      });
      if (checkWallets == 0) {
        await Helpers.createWallet(user.email, user._id);

        const allWalletCurrency = await WalletCurrencyModel.find({
          code: { $ne: "USDT" },
        });

        await Promise.all(
          allWalletCurrency?.map(async (currency) => {
            await Wallet.create({
              user_id: newUser?._id,
              wallet_currency_id: currency?._id,
              balance: 0,
              status: false,
            });
          })
        );
      }
      if (user?.social_id == null) {
        await user.updateOne({
          email_verify: true,
          social_id: id,
          social_type: type,
        });
      }
      let result = browser(req.headers["user-agent"]);
      let ipAddress = clientIp(req);
      await LoginHistroy.create({
        user_id: user._id,
        browser: result?.name,
        ip_address: ipAddress,
        app_type: result?.mobile ? "Android" : "Web",
      });
      createSendToken(user, 200, req, res);
    } else {
      const ipAddress = clientIp(req);
      const referralCode = await Helpers.generateReferralCode();
      const newUser = await User.create({
        name: name,
        username: userName,
        email: null,
        email_verify: true,
        image: null,
        password: null,
        confirm_password: null,
        referral_code: referralCode,
        social_id: id,
        social_type: type,
        wallet: 0,
        last_login_date: currentTime,
        reward_start_date: formattedDate,
        reward_end_date: EndDate,
        reward_next_date: nextDate,
        weekly_challenges_start_date: formattedDate,
        weekly_challenges_end_date: weekDate,
        same_day_login: false,
        is_reward: true,
        is_spin: false,
        daily_spin_time: currentTime,
        after_24h_spin_time: currentTime,
        daily_spin_date: formattedDate,
        bonzi_daily_spin_time: currentTime,
        after_24h_bonzi_spin_time: currentTime,
        bonzi_daily_spin_date: formattedDate,
        is_front_site: true,
        ip_address: ipAddress,
      });
      await Helpers.createWallet(newUser.email, newUser?._id);

      const admin = await Admin.findOne({ username: "admin" });
      await adminNotification.create({
        admin_id: admin._id,
        user_id: newUser._id,
        title: "New User Account Registered",
        notification_type: "user_register",
      });

      const allWalletCurrency = await WalletCurrencyModel.find({
        code: { $ne: "USDT" },
      });

      await Promise.all(
        allWalletCurrency?.map(async (currency) => {
          await Wallet.create({
            user_id: newUser?._id,
            wallet_currency_id: currency?._id,
            balance: 0,
            status: false,
          });
        })
      );
      await LoginHistroy.create({
        user_id: newUser?._id,
        browser: result?.name,
        ip_address: ipAddress,
        app_type: result?.mobile ? "Android" : "Web",
      });
      return createSendToken(newUser, 200, req, res);
    }
  }
});

// Only for rendered pages, no errors!
exports.isLoggedIn = async (req, res, next) => {
  if (req.cookies.jwt) {
    try {
      // 1) verify token
      const decoded = await promisify(jwt.verify)(
        req.cookies.jwt,
        process.env.JWT_SECRET
      );
      // 2) Check if user still exists
      const currentUser = await User.findById(decoded.id);
      if (!currentUser) {
        return next();
      }
      // 3) Check if user changed password after the token was issued
      if (currentUser.changedPasswordAfter(decoded.iat)) {
        return next();
      }
      // THERE IS A LOGGED IN USER
      res.locals.user = currentUser;
      return next();
    } catch (err) {
      return next();
    }
  }
  next();
};



exports.getLoggedUser = catchAsync(async (req, res, next) => {
  const getUser = await User.findById(req.params.id).lean();

  if (!getUser) {
    return next(new AppError("User Not Found.", 404));
  }

  // Fetch the wallet first
  const wallet = await Wallet.findOne({
    user_id: getUser._id,
    status: Common.ACTIVE,
  }).lean();

  if (!wallet) {
    return next(new AppError("Wallet Not Found.", 404));
  }

  // Now fetch the wallet_currency and other settings
  const [wallet_currency, userCount, referral, usdtValueOfCoins] =
    await Promise.all([
      WalletCurrencyModel.findById(wallet.wallet_currency_id).lean(),
      User.countDocuments(),
      GeneralSetting.findOne()
        .select(
          "referral_amount referral_user_number referral_game_number -_id"
        )
        .lean(),
      GeneralSetting.findOne().select("No_Of_Coins USDT_Value  -_id").lean(),
    ]);

  if (!wallet_currency) {
    return next(new AppError("Wallet Currency Not Found.", 404));
  }

  const [
    totalWins,
    totalLosses,
    totalInvests,
    referralTodayIncomeTotal,
    UserTaskcount,
  ] = await Promise.all([
    GameLog.find({
      user_id: getUser._id,
      wallet_currency_id: wallet_currency._id,
      win_status: WIN,
      status: true,
    }).lean(),
    GameLog.find({
      user_id: getUser._id,
      wallet_currency_id: wallet_currency._id,
      win_status: LOSS,
      status: true,
    }).lean(),
    GameLog.find({
      user_id: getUser._id,
      wallet_currency_id: wallet_currency._id,
      result: { $ne: null },
      status: true,
    }).lean(),
    ReferralHistroy.find({
      user_id: getUser._id,
      wallet_currency_id: wallet_currency._id,
      status: true,
     
    }).lean(),

    UserTasks.countDocuments({ user_id: getUser._id, Status: "Completed" }),
  ]);

  const totalWin = totalWins.reduce(
    (totalAmount, element) => totalAmount + (element.win_amount || 0),
    0
  );
  const totalLoss = totalLosses.reduce(
    (totalAmount, element) => totalAmount + element.invest,
    0
  );
  const totalInvest = totalInvests.reduce(
    (totalAmount, element) => totalAmount + element.invest,
    0
  );

  const referralTodayCount = referralTodayIncomeTotal.reduce(
    (totalAmount, element) => totalAmount + element.amount,
    0
  );
  // const totalTimeInSeconds =
  //   gamelogs.length > 0 ? gamelogs[0].totalTimeInSeconds : 0;

  const data = {
    _id: getUser._id,
    userCount,
    UserTaskcount,
    username: getUser.username,
    chatId:getUser.chatId,
    image: getUser.image,
    NextAd_Time: getUser.NextAd_Time,
    // adsRewardEndtime: getUser.adsRewardEndtime,
    // adsRewardEndtime2: getUser.adsRewardEndtime2,
    // adsRewardEndtime3: getUser.adsRewardEndtime3,
    // adsRewardEndtime4: getUser.adsRewardEndtime4,
    // adsRewardEndtime5: getUser.adsRewardEndtime5,
    WalletAddress: getUser.WalletAddress,
    first_name: getUser.first_name,
    last_name: getUser.last_name,
    gamelogCount:totalInvests.length,
    totalWin: totalWin.toFixed(2),
    totalLoss: totalLoss.toFixed(2),
    totalInvest: totalInvest.toFixed(2),
    totalReferralIncome: referralTodayCount.toFixed(2),
    totalReferralCount:referralTodayIncomeTotal.length,
    // todayReferralncome: referralTodayCount.toFixed(2),
    referral,
    UsdtValueOfCoins: usdtValueOfCoins,
    wallet_balance: wallet?.balance || 0,
    currency_id: wallet_currency?._id,
    currency_code: wallet_currency?.code || "$",
    currency_image: wallet_currency?.image,
    // totalGameTime: totalTimeInSeconds, // Add the total game time
  };

  res.status(200).json({
    status: "success",
    data,
    message: "Logged in User retrieved successfully",
  });
});

exports.updateProfile = catchAsync(async (req, res, next) => {
  const loggedUser = req.user;
  const users = await User.findByIdAndUpdate(loggedUser._id, {
    username: req.body.username,
    WalletAddress: req.body.WalletAddress,
  });
  if (!users) {
    res.status(404).json({
      status: "false",
      message: "Users document not found.",
    });
  }
  res.status(200).json({
    status: "success",
    message: "Users updated Successfully.",
  });
});

// manage user cover Profile Image api
exports.updateProfileImage = catchAsync(async (req, res, next) => {
  const loggedUser = req.user;
  if (req.file && req.file.image) image = "public/img/users/" + req.file.image;
  if (loggedUser.image) {
    fs.unlink(
      path.resolve(`${__dirname}/../../../${loggedUser.image}`),
      (err) => {
        if (err) console.log(err);
      }
    );
  }
  const users = await User.findByIdAndUpdate(loggedUser._id, {
    image:
      req.file && req.file.image ? "public/img/users/" + req.file.image : null,
  });
  if (!users) {
    res.status(404).json({
      status: "false",
      message: "Users document not found.",
    });
  }
  res.status(200).json({
    status: "success",
    message: "User cover updated Successfully.",
  });
});

// get currency
exports.getCurrencies = catchAsync(async (req, res, next) => {
  const currencies = await Currency.find();
  if (!currencies) {
    res.status(404).json({
      status: "success",
      message: "Currency not found.",
    });
  }
  //    currency retrived
  res.status(200).json({
    status: "success",
    data: currencies,
    message: "Currency retrived Successfully.",
  });
});

// Get All games
exports.getAllGames = catchAsync(async (req, res, next) => {
  const games = await Game.find();
  res.status(200).json({
    status: "success",
    totalRecord: games?.length,
    data: games,
    message: "Game Retrieved Successfully.",
  });
});

function makeid(length) {
  let result = "";
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const charactersLength = characters.length;
  let counter = 0;
  while (counter < length) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
    counter += 1;
  }
  return result;
}

exports.getusertasks = catchAsync(async (req, res) => {

  const user = await User.findById(req.user._id)

  const CompletedTasks = await UserTasks.find({
    user_id: req.user._id,
    Status: "Completed",
  });


  const dailyChallenge =
    (
      await DailyChallenge.findOne({ Status: "Active" }).select("Tasks")
    )?.Tasks.filter((Task) => Task.TaskStatus === "Active") || [];
  if (!dailyChallenge) {
    return res.status(404).json({
      status: "failed",
      message: "Active tasks not found.",
    });
  }

  const userTasksStatus = dailyChallenge.map((dailyTask) => {
    const userTask = CompletedTasks.find(
      (userTask) => userTask.TaskId.toString() === dailyTask._id.toString()
    );
    const isTaskCompleted = !!userTask;

    return {
      TaskId: dailyTask._id,
      TaskName: dailyTask.TaskName,
      TaskStatus: dailyTask.TaskStatus,
      Subtask: dailyTask.Subtask,
      Description: dailyTask.Description,
      sitelink: dailyTask.sitelink,
      Siteimg: dailyTask.Siteimg,
      taskImage: dailyTask.taskImage,
      RewardPoints: dailyTask.RewardPoints,
      Status: isTaskCompleted ? userTask.Status : "Pending"

    };
  });

 

  return res.status(200).json({
    status: "Success",
    data: userTasksStatus,
    message: "Matching tasks fetched successfully.",
  });
});

exports.TaskStatus = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { TaskId, RewardPoints } = req.body;
 

  if (!RewardPoints || !TaskId) {
    return res.status(404).json({
      status: "failed",
      message: "All fields are mandatory.",
    });
  }
  const dailyChallenge = (await DailyChallenge.findOne({ Status: "Active" }).select("Tasks"))?.Tasks.filter((Task) => Task.TaskStatus === "Active" && Task._id.toString() ===TaskId) || [];
  if (dailyChallenge.length === 0) {
    return res.status(404).json({
      status: "Fail",
      message: "Invalid task.",
    });
  }
  if (parseFloat(RewardPoints) != parseFloat(dailyChallenge[0].RewardPoints)) {
    return res.status(404).json({
      status: "Fail",
      message: "Invalid Reward Amount.",
    });
  }
  const taskdataexist = await UserTasks.findOne({ user_id: user._id, TaskId: TaskId });
  if (taskdataexist) {
    return res.status(404).json({
      status: "Fail",
      message: "You have already claimed the task reward.",
    });
  }
  const tokendata = await WalletCurrencyModel.findOne({ code: "USDT" });
  const wallets = await Wallet.findOne({
    user_id: user._id,
    wallet_currency_id: tokendata._id,
  });

  const walletbal = await Wallet.findOneAndUpdate(
    { user_id: user._id, wallet_currency_id: tokendata._id },
    {
      $set: { balance: parseFloat(wallets.balance) + parseFloat(RewardPoints) },
    },
    { new: true }
  );

  const UserTaskupdate = await UserTasks.create({
    user_id: user._id,
    TaskId: TaskId,
    Status: "Completed",
    RewardPoints: RewardPoints,
  });
  if (!UserTaskupdate) {
    return res.status(404).json({
      status: "failed",
      message: "Data not found.",
    });
  }
  return res.status(200).json({
    status: "Success",
    message: "User task status and balace updated successfully.",
  });
});

exports.UserLeaderboard = catchAsync(async (req, res) => {
  const currency = await WalletCurrencyModel.findOne({ code: "USDT" });
  if (!currency) {
    res.status(404).json({
      status: "Failed",
      message: "USDT currency data not found.",
    });
  }

  const leaderbordsettings = await LeaderboardSetting.findOne({
    Status: "Active",
  });
  if (!leaderbordsettings) {
    res.status(404).json({
      status: "Failed",
      message: "Leaderbordsettings not found.",
    });
  }
  let userdata = await Wallet.find({ wallet_currency_id: currency._id })
    .sort({ balance: -1 })
    .limit(leaderbordsettings.NoOf_Winners);

  if (!userdata) {
    res.status(404).json({
      status: "Failed",
      message: "User wallet data regardiing USDT not found.",
    });
  }

  const userPromises = userdata.map(async (data) => {
    const users = await User.findOne({ _id: data.user_id });
    if (!users) {
      res.status(404).json({
        status: "Failed",
        message: "Users not found.",
      });
    }
    return {
      user_id: users._id,
      username: users.username,
      WalletAddress: users.WalletAddress,
      Tokens_Earned: data.balance,
      rank: 0, // Placeholder for rank
    };
  });
  const user = await Promise.all(userPromises);

  user.forEach((u, index) => {
    u.rank = index + 1;
  });

  res.status(200).json({
    status: "success",
    data: user,
  });
});



exports.Addclaim = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const { RewardPoints } = req.body;
  if (!RewardPoints) {
   return res.status(404).json({
      status: "Failed",
      message: "All fields are mandatory.",
    });
  }
    const startOfToday = new Date();

    startOfToday.setHours(0, 0, 0, 0); // Set to today's midnight

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999); // Set to tomorrow's midnight
    const DailyBonusdata = await DailySpinRewardHistory.findOne({
      user_id: req.user._id,
      createdAt: {
        $gte: startOfToday,
        $lte: endOfToday,
      },
    });
    if(DailyBonusdata){
      return res.status(422).json({
        status: "Failed",
      message: "You have already claimed reward today.",
      }); 
    }

  const tokens = await WalletCurrencyModel.findOne({ code: "USDT" });
  const wallets = await Wallet.findOne({
    user_id: user._id,
    wallet_currency_id: tokens?._id,
  });

  let isSolanaWallet = false;
  if (wallets && wallets.wallet_id) {
    try {
      isSolanaWallet = PublicKey.isOnCurve(wallets.wallet_id);
    } catch (error) {
      // If an error occurs, treat it as an invalid wallet
      isSolanaWallet = false;
    }
  }
 
 

  if ((user && !wallets) || !isSolanaWallet && wallets) {
    await Helpers.createWallet(user._id,isSolanaWallet,wallets);
  }
  const dailyPlan =
    (
      await DailyRewardplan.findOne({
        wallet_currency_id: tokens?._id,
      }).select("dailyrewards")
    )?.dailyrewards.filter((reward) => reward.Status === "Active") || [];

  if (!dailyPlan) {
    return res.status(404).json({
      status: "error",
      message: "DailyPlan Not Found.",
    });
  }
  if (parseFloat(RewardPoints) != parseFloat(dailyPlan[0].daily_reward_amount)) {
    return res.status(404).json({
      status: "error",
      message: "Invalid reward amount.",
    });
  }

  const claim = await DailySpinRewardHistory.create({
    user_id: user._id,
    RewardPoints: RewardPoints,
    Status: "Claimed",
  });
  if (!claim) {
    return res.status(404).json({
      status: "Failed",
      message: "Unable to update User daily bonus claim status.",
    });
  }

  const walletbal = await Wallet.findOneAndUpdate(
    { user_id: user._id, wallet_currency_id: tokens._id },
    { $set: { balance: wallets.balance + parseInt(RewardPoints) } },
    { new: true }
  );

  if (!walletbal) {
    return res.status(404).json({
      status: "Failed",
      message: "Unable to update User wallet balance at daily bonus claim.",
    });
  }
  return res.status(200).json({
    status: "Success",
    message: "Claimdata and balance updated successfully.",
  });
});


exports.getuserClaim = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  const userbonusdata = await DailySpinRewardHistory.findOne({
    Status: "Pending",
    user_id: user._id,
  });

  if (!userbonusdata) {
    return res.status(200).json({
      status: "Success",
      message: "Reward claimed already.",
    });
  }
  return res.status(200).json({
    status: "success",
    data: userbonusdata,
    message: "Reward Claim  retrieved successfully.",
  });
});

exports.getLeaderboard = catchAsync(async (req, res) => {
  const leaderboard = await LeaderboardSetting.find();
  if (!leaderboard) {
    return res.status(404).json({
      status: "Failed",
      message: "Unable to get leaderboard.",
    });
  }
  return res.status(200).json({
    status: "success",
    data: leaderboard,
    message: "Leaderboard retrieved successfully.",
  });
});

// exports.AdRewards = catchAsync(async (req, res) => {
//   const { Rewardpoints, Adtype, Ad_Id, adsRewardEndtime, adsRewardEndtime2, adsRewardEndtime3, adsRewardEndtime4, adsRewardEndtime5, user_id } =
//     req.body;
//   console.log(req.body, "body");

//   if (!Rewardpoints) {
//     return res.status(404).json({
//       status: "Failed",
//       message: "All fields are required.",
//     });
//   }
//   const userupdate = await User.findOneAndUpdate(
//     { _id: user_id },
//     {
//       adsRewardEndtime: adsRewardEndtime, adsRewardEndtime2: adsRewardEndtime2, adsRewardEndtime3: adsRewardEndtime3,
//       adsRewardEndtime4: adsRewardEndtime4, adsRewardEndtime5: adsRewardEndtime5
//     }
//   );
//   if (!userupdate) {
//     return res.status(404).json({
//       status: "Failed",
//       message: "Unable to update user ads reward times.",
//     });
//   }
//   const startOfToday = new Date();

//   startOfToday.setHours(0, 0, 0, 0); // Set to today's midnight
//   console.log(startOfToday, "startOfToday");
//   const endOfToday = new Date();
//   endOfToday.setHours(23, 59, 59, 999); // Set to tomorrow's midnight
//   console.log(endOfToday, "endOfToday");

//   var AdsRewarddata = await AdsReward.find({
//     Adtype: Adtype,
//     user_id: req.user._id,
//     createdAt: {
//       $gte: startOfToday,
//       $lte: endOfToday,
//     },
//   });



//   const adcountdata = await GeneralSettingModel.findOne({}).select(
//     "Ad1Count Ad2Count Ad3Count Ad4Count Ad5Count"
//   );

//   if ((Adtype === "TelegramAd1" && AdsRewarddata.length < adcountdata.Ad1Count) ||
//     (Adtype === "TelegramAd2" && AdsRewarddata.length < adcountdata.Ad2Count) ||
//     (Adtype === "TelegramAd3" && AdsRewarddata.length < adcountdata.Ad3Count) ||
//     (Adtype === "TelegramAd4" && AdsRewarddata.length < adcountdata.Ad4Count) ||
//     (Adtype === "TelegramAd5" && AdsRewarddata.length < adcountdata.Ad5Count)
//   ) {

//     const dailyChallenge = (await DailyChallenge.findOne({ Status: "Active" }).select("Tasks"))?.Tasks
//       .filter((Task) => Task.TaskStatus === "Active" && (Task._id.toString() === Ad_Id)) || [];
//     if (dailyChallenge.length === 0) {
//       return res.status(404).json({
//         status: "Fail",
//         message: "Invalid task.",
//       });
//     }
//     console.log(Rewardpoints != dailyChallenge[0].RewardPoints);

//     if (Rewardpoints != dailyChallenge[0].RewardPoints) {
//       return res.status(404).json({
//         status: "Fail",
//         message: "Invalid Reward Amount.",
//       });
//     }
//     const rewardupdate = await AdsReward.create({
//       user_id: user_id,
//       Adtype: Adtype,
//       Rewardpoints: Rewardpoints,
//     });
//     if (!rewardupdate) {
//       return res.status(404).json({
//         status: "Failed",
//         message: "Adlimit reached To claim ads reward wait for tomorrow.",
//       });
//     }
//     const tokens = await WalletCurrencyModel.findOne({ code: "USDT" });
//     const wallets = await Wallet.findOne({
//       user_id: user_id,
//       wallet_currency_id: tokens._id,
//     });
//     const walletbal = await Wallet.findOneAndUpdate(
//       { user_id: user_id, wallet_currency_id: tokens._id },
//       { $set: { balance: wallets.balance + parseInt(Rewardpoints) } },
//       { new: true }
//     );
//     console.log(walletbal, "vwalletbal");

//     if (!walletbal) {
//       return res.status(404).json({
//         status: "Failed",
//         message: "Unable to update User wallet balance at daily bonus claim.",
//       });
//     }
//     return res.status(200).json({
//       status: "success",
//       message: "Ads reward added successfully.",
//     });
//   } else {


//     return res.status(404).json({
//       status: "Failed",
//       message: "Your ads limit exceeded,Watch and Claim tommorrow.",
//     });
//   }
// });


exports.AdRewards = async (req, res) => {
  try {
    const { Rewardpoints, Adtype, Ad_Id, NextAd_Time, user_id } = req.body;
    console.log(req.body, "body");

    if (!Rewardpoints) {
      return res.status(400).json({
        status: "Failed",
        message: "All fields are required.",
      });
    }

    // Update user ad reward times dynamically (if needed)
    // Assuming you want to update NextAd_Time field for user dynamically
    const userUpdate = await User.findOneAndUpdate(
      { _id: user_id },
      { NextAd_Time: NextAd_Time }
    );
    if (!userUpdate) {
      return res.status(404).json({
        status: "Failed",
        message: "Unable to update user ads reward time.",
      });
    }

    // Date range for today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    // Find active task document
    const taskDoc = await DailyChallenge.findOne({ Status: "Active" });
    console.log(taskDoc, "taskDoc");

    if (!taskDoc) {
      return res.status(404).json({
        status: "Failed",
        message: "No active tasks found.",
      });
    }

    // Find the task inside Tasks array matching Ad_Id and Active status
    const task = taskDoc.Tasks.find(
      (t) => t._id.toString() === Ad_Id && t.TaskStatus === "Active"
    );

    if (!task) {
      return res.status(404).json({
        status: "Fail",
        message: "Invalid or inactive task.",
      });
    }


    // Check reward points match
    if (parseFloat(Rewardpoints) !== parseFloat(task.RewardPoints)) {
      return res.status(400).json({
        status: "Fail",
        message: "Invalid Reward Amount.",
      });
    }

    // Count today's rewards for this user, Adtype and Ad_Id
    // const todayRewardCount = await AdsrewardHistory.countDocuments({
    //   user_id: user_id,
    //   Adtype,
    //   Ad_Id: Ad_Id,
    //   createdAt: { $gte: startOfToday, $lte: endOfToday },
    // });
    const todayRewardCount = await AdsrewardHistory.countDocuments({
      user_id: user_id,
      Adtype,
      Ad_Id: Ad_Id,
      createdAt: { $gte: startOfToday, $lte: endOfToday },
    });
    console.log(todayRewardCount, "todayRewardCount");


    // Check if user exceeded ad count limit for this task
    if (todayRewardCount >= task.adcount) {
      return res.status(400).json({
        status: "Failed",
        message: "Your ads limit exceeded, watch and claim tomorrow.",
      });
    }

    // Create ads reward history record
    const rewardCreate = await AdsrewardHistory.create({
      user_id,
      Adtype,
      Ad_Id,
      Rewardpoints,
      NextAd_Time,
    });

    if (!rewardCreate) {
      return res.status(500).json({
        status: "Failed",
        message: "Failed to create ads reward.",
      });
    }

    // Update user's wallet balance (assumed walletCurrency = USDT)
    const token = await WalletCurrencyModel.findOne({ code: "USDT" });
    if (!token) {
      return res.status(404).json({
        status: "Failed",
        message: "USDT token not found.",
      });
    }

    const wallet = await Wallet.findOne({
      user_id,
      wallet_currency_id: token._id,
    });
    if (!wallet) {
      return res.status(404).json({
        status: "Failed",
        message: "User wallet not found.",
      });
    }

    const updatedWallet = await Wallet.findOneAndUpdate(
      { user_id, wallet_currency_id: token._id },
      { $set: { balance: wallet.balance + parseFloat(Rewardpoints) } },
      { new: true }
    );
  

    if (!updatedWallet) {
      return res.status(500).json({
        status: "Failed",
        message: "Unable to update user wallet balance.",
      });
    }

    // Success response
    return res.status(200).json({
      status: "success",
      message: "Ads reward added successfully.",
      data: rewardCreate,
    });
  } catch (error) {
    console.error("AdRewards error:", error);
    return res.status(500).json({
      status: "Failed",
      message: "Internal server error.",
    });
  }
};


exports.GetAdsEndTime = catchAsync(async (req, res) => {
  // Find active TaskData documents
  const tasks = await DailyChallenge.find({ Status: 'Active' });

  if (!tasks || tasks.length === 0) {
    return res.status(404).json({
      status: 'Failed',
      message: 'No active task documents found.',
    });
  }

  // Flatten all active tasks from all tasks docs
  const activeTasks = tasks.flatMap(doc =>
    doc.Tasks.filter(t => t.TaskStatus === 'Active')
  );

  if (activeTasks.length === 0) {
    return res.status(404).json({
      status: 'Failed',
      message: 'No active tasks found.',
    });
  }

  // For each active task, get user's latest NextAd_Time from AdsrewardHistory
  const adsWithNextEndTime = await Promise.all(
    activeTasks.map(async (task) => {
      const adReward = await AdsrewardHistory.findOne(
        { Ad_Id: task._id, user_id: req.user_id },
        null,
        { sort: { NextAd_Time: -1 } }
      );

      return {
        adId: task._id,
        TaskName: task.TaskName,
        adNextEndTime: adReward ? adReward.NextAd_Time : null,
      };
    })
  );

  return res.status(200).json({
    status: 'success',
    data: adsWithNextEndTime,
    message: 'Tasks with end time fetched successfully.',
  });
});

exports.getTokens = catchAsync(async (req, res) => {
  const tokendatas = await Token.find();
  if (!tokendatas) {
    return res.status(404).json({
      status: "Failed",
      message: "Unable to get tokendata.",
    });
  }
  return res.status(200).json({
    status: "success",
    data: tokendatas,
    message: "Tokens  retrieved successfully.",
  });
});

exports.UserReferralboard = catchAsync(async (req, res) => {
  const referralCounts = await ReferralHistroy.aggregate([
    {
      $group: {
        _id: "$user_id",
        referralCount: { $sum: 1 },
      },
    },
    {
      $sort: { referralCount: -1 },
    },
  ]);


  const referralDetails = referralCounts.map(async (referral) => {
    const user = await User.findOne({ _id: referral._id });


    return {
      userId: referral._id,
      referralCount: referral.referralCount,
      username: user ? user.username : null,
    };
  });
  const referralData = await Promise.all(referralDetails);

  res.status(200).json({
    status: "success",
    data: referralData,
  });
});

exports.Gettasks = catchAsync(async (req, res) => {
  const tasks = await DailyChallenge.find({ Status: "Active" });

  if (!tasks) {
    return res.status(404).json({
      status: "Failed",
      message: "Unable to get tasks.",
    });
  }
  return res.status(200).json({
    status: "success",
    data: tasks,
    message: "Task retrieved successfully.",
  });
});

exports.getAllSettings = catchAsync(async (req, res, next) => {
  const generalSetting = await GeneralSettingModel.findOne();
  if (!generalSetting) {
    res.status(404).json({
      status: "success",
      message: "General Setting not found.",
    });
  }
  const allGameStatus = await GameStatus.find();
  const totalPlayCount = allGameStatus.reduce(
    (acc, game) => acc + game.count_total_play,
    0
  );
  const totalPlayInvestCount = allGameStatus.reduce(
    (acc, game) => acc + game.count_total_invest,
    0
  );

  res.status(200).json({
    status: "success",
    data: generalSetting,
    totalPlayCount,
    totalPlayInvestCount,
    message: "General Setting Retrieved Successfully.",
  });
});


exports.getAllBanners = catchAsync(async (req, res, next) => { 
  const features = new APIFeatures(Banner.find(), req.query) 
      .filter() 
      .sort() 
      .paginate(); 
  const total_record = await Banner.find(); 
  const banners = await features.query; 
   
  res.status(200).json({ 
      status: 'success', 
      results: banners.length, 
      total_record: total_record.length, 
      data: banners, 
      message: "Banners retrieved successfully." 
  }); 
});
