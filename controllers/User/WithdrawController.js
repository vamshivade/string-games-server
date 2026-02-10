const catchAsync = require("../../utils/CatchSync");
const AppError = require("../../utils/ApiError");
const Withdraw = require("../../models/WithdrawModel");
const User = require("../../models/UserModel");
const { startOfDay, endOfDay } = require("date-fns");
const { Address } = require('@ton/core'); 
const fs = require('fs');
const Wallet = require("../../models/Wallet");
const WalletCurrency = require("../../models/WalletCurrencyModel");
const Helpers = require("../../utils/Helper");
const Common = require("../../common/common");

const ApiFeartureAggerate = require("../../utils/ApiFeartureAggerate");
const Admin = require("./../../models/AdminModel");
const adminNotification = require("./../../models/AdminNotification");
const WithdrawMethod = require("../../models/WithdrawMethod");
const axios = require('axios');

const WalletMethod = require("../../models/WalletMethod");
const fetch = require("node-fetch");
const { PublicKey } = require("@solana/web3.js");
const SUCCESS = 1;
const PENDING = 2;
const CANCEL = 3;
const TRANSFERED = 4;
// filterObject
const filterObj = (obj, ...allowedFields) => {
  const newObj = {};
  Object.keys(obj).forEach((el) => {
    if (allowedFields.includes(el)) newObj[el] = obj[el];
  });
  return newObj;
};

// get all withdraw
exports.getAllWithdrawLog = catchAsync(async (req, res, next) => {
  const user = req.user;
  const condition = [
    {
      $lookup: {
        from: "users",
        localField: "user_id",
        foreignField: "_id",
        as: "user_id",
        pipeline: [
          {
            $project: {
              _id: 1,
              username: 1,
            },
          },
        ],
      },
    },
    {
      $lookup: {
        from: "withdraw_methods",
        localField: "method_id",
        foreignField: "_id",
        as: "method_id",
        pipeline: [
          {
            $project: {
              form_id: 1,
              name: 1,
              currency: 1,
              min_amount: 1,
              max_amount: 1,
              percent_charge: 1,
              fixed_charge: 1,
              rate: 1,
              description: 1,
              status: 1,
            },
          },
        ],
      },
    },
    {
      $match: {
        "user_id._id": user._id,
      },
    },
  ];
  if (req.query.search) {
    condition.push({
      $match: {
        $or: [
          {
            "user_id.first_name": {
              $regex: req.query.search,
              $options: "i",
            },
          },
          {
            "user_id.email": {
              $regex: req.query.search,
              $options: "i",
            },
          },
          {
            "user_id.username": {
              $regex: req.query.search,
              $options: "i",
            },
          },
          {
            trx: {
              $regex: req.query.search,
              $options: "i",
            },
          },
        ],
      },
    });
  }

  if (req.query.startDate || req.query.endDate) {
    condition.push({
      $match: {
        $or: [
          {
            createdAt: {
              $gte: startOfDay(new Date(req.query.startDate)),
              $lte: endOfDay(new Date(req.query.endDate)),
            },
          },
        ],
      },
    });
  }

  if (req.query.amount) {
    condition.push({
      $match: {
        amount: parseFloat(req.query.amount),
      },
    });
  }

  const withdraws = await Withdraw.aggregate(
    new ApiFeartureAggerate(condition, req.query).aggregate()
  );
  const withdraws_total = await Withdraw.aggregate(
    new ApiFeartureAggerate(condition, req.query).totalAggregate()
  );
  if (!withdraws) {
    return res.status(404).json({
      status: "fail",
      message: "Withdraw not found.",
    });
  }
  // send response to banner
  res.status(200).json({
    status: "success",
    result: withdraws.length,
    withdraws_total: withdraws_total.length,
    data: withdraws,
    message: "Withdraw Log retrived Successfully",
  });
});


exports.getWithdrawLog = catchAsync(async (req, res, next) => {
  console.log("CALLED");
  const page = req.query.page * 1 || 1; // Default to page 1 if not provided
  const limit = req.query.limit * 1 || 10;
  const skip = (page - 1) * limit;
  const withdraw = await Withdraw.find({
    user_id: req.user._id,
    status: { $in: [PENDING, CANCEL, TRANSFERED] }, // 1,
  }).sort({ createdAt: -1 }).limit(req.query.limit).skip(skip);
  // .populate({ path: "user_id", select: "username" });
  if (!withdraw) {
    return res.status(404).json({
      status: "fail",
      message: "Withdraw not found.",
    });
  }
  // send response to banner
  res.status(200).json({
    status: "success",
    data: withdraw,
    pages: Math.ceil(withdraw.length / limit),
    page: page,
    limit: limit,
    message: "Withdraw Log retrived Successfully",
  });
});

exports.withdrawRequest = catchAsync(async (req, res, next) => {
  const {
    withdraw_method,
    wallet_currency_id,
    wallet_id,
    amount,
    USDT_Amount,
  } = req.body;


  if (!req.user.username) {
    return res.status(422).json({
      status: "fail",
      message: "Please Update username before Making Withdrawal",
    });
  }
  // Attempt to create a PublicKey object
  const withdrwMethod = await WithdrawMethod.findById(withdraw_method);
  if (!withdrwMethod) {
    return res.status(404).json({
      status: "fail",
      message: "Invalid Gateway Limit not found.",
    });
  }
  if (USDT_Amount < withdrwMethod.min_limit||USDT_Amount > withdrwMethod.max_limit) {
    return res.status(422).json({
      status: "fail",
      message: "Withdrawal amount should be within the limits,Please check and retry again."
    })
  }
  if (withdrwMethod.name === "SOL") {
    // Attempt to create a PublicKey object
    let isSolanaWallet = false;
    try {
      isSolanaWallet = PublicKey.isOnCurve(wallet_id);
    } catch (error) {
      // If an error occurs, treat it as an invalid wallet
      isSolanaWallet = false;
    }
    if (!isSolanaWallet) {
      return res.status(422).json({
        status: "fail",
        message: "Invalid Solana Wallet",
      });
    }
  } else {
    function isValidTonAddress(wallet_id) {
      try {
        Address.parse(wallet_id);
        return true;
      } catch (error) {
        return false;
      }
    }

    if (!isValidTonAddress(wallet_id)) {
      return res.status(422).json({
        status: "fail",
        message: "Invalid Ton Wallet",
      });
    }
  }
  const user = req.user;
  const walletCurrency = await WalletCurrency.findById(wallet_currency_id);
  if (!walletCurrency) {
    return res.status(422).json({
      status: "fail",
      error: "Wallet Not Found",
      message: "Something wrong! Your Wallet Is Not Active",
    });
  }
  const wallet = await Wallet.findOne({
    user_id: user._id,
    wallet_currency_id: walletCurrency._id,
  });
  if (!wallet) {
    return res.status(422).json({
      status: "fail",
      error: "Wallet Not Found",
      message: "Something wrong! Try again later",
    });
  }

  if (wallet.balance < amount) {
    return res.status(422).json({
      status: "fail",
      message: "Wallet balance is less than withdraw amount.",
    });
  }

  const pendingWithdrawRequests = await Withdraw.find({
    user_id: user._id,
    status: PENDING,
    createdAt: {
      $gte: startOfDay(new Date()),
      $lte: endOfDay(new Date()),
    },
  });

  if (pendingWithdrawRequests && pendingWithdrawRequests.length > 0) {
    return res.status(422).json({
      status: "fail",
      message: "User already submited withdraw request today.",
    });
  }
  if (amount !== 0 && amount !== null && amount !== undefined) {
    const charge =
      withdrwMethod.fixed_charge +
      (USDT_Amount * withdrwMethod.percent_charge) / 100;

    const payable = USDT_Amount - charge;
    // console.log(payable, "payable");

    const balance = USDT_Amount;

    const withCharges = charge;

    if (balance < withCharges) {
      return res.status(422).json({
        status: "fail",
        message: "Withdraw Charges are Bigger Than Withdraw Amount",
      });
    }

    if (wallet.balance < amount) {
      return res.status(422).json({
        status: "fail",
        message:
          "User is already follow withdraw limit but user have an insufficient balance.",
      });
    }

    const withdrawalRecord = await Withdraw.create({
      user_id: user._id,
      method_id: withdrwMethod._id,
      wallet_currency_id: walletCurrency._id,
      wallet_id: wallet_id,
      amount: amount,
      USDT_Amount: USDT_Amount.toFixed(3),
      currency: withdrwMethod.currency,
      charge: charge ? charge.toFixed(3) : 0,
      after_charge: payable.toFixed(3),
      status: PENDING,
    });

    const balances = wallet.balance - amount;
    await wallet.updateOne({
      balance: balances,
    });

    const admin = await Admin.findOne({ username: "admin" });
    await adminNotification.create({
      admin_id: admin._id,
      user_id: user._id,
      title: "New Withdraw Requested.",
      notification_type: "withdraw_request",
    });

    const sendMessageUrl = `https://api.telegram.org/bot6178515015:AAHRXqz33SkwKri6zLqR9MTGIRp-1fYgHik/sendMessage`;
    const text = `Your withdraw request has been submitted. Withdraw process can take 1 hr to 24 hrs.`;


    try {
      const response = await axios.get(sendMessageUrl, {
        params: {
          chat_id: user.chatId,
          text: text,
        },
      });

      if (response.data.ok) {
        console.log(`Notification sent to user ${user.chatId}`);
      } else {
        console.error(`Failed to send notification to user ${user.chatId}:`, response.data);
      }
    } catch (error) {
      if (error.response) {
        console.error(`Error sending notification to user ${user.chatId}:`, {
          status: error.response.status,
          data: error.response.data,
        });
      }
    }
    // send response to withdraw request
    return res.status(200).json({
      status: "success",

      message: "Withdraw Request create successfully",
    });
  } else {
    return res.status(404).json({
      status: "Fail",
      message: `Please select "Network" before entering Withdrawal amount and WalletId`,
    });
  }
});

exports.getGatewayMethod = catchAsync(async (req, res, next) => {
  const withdrawMethods = await WithdrawMethod.find({ status: true });
  if (!withdrawMethods) {
    return res.status(404).json({
      status: "fail",
      message: "Withdraw Method not found.",
    });
  }
  // send response to banner
  res.status(200).json({
    status: "success",
    data: withdrawMethods,
    message: "Withdraw Method retrived Successfully",
  });
});
