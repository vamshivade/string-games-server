const WalletMethod = require('../../models/WalletMethod');
const WalletCurrencyModel = require('../../models/WalletCurrencyModel');
// const DepositMethod = require('../../models/GatewayCurrency');
const WithdrawMethod = require('../../models/WithdrawMethod');
const catchAsync = require('../../utils/CatchSync');
const AppError = require('../../utils/ApiError');
const COMMON = require('../../common/common');
const APIFeatures = require("./../../utils/ApiFeature");
const Wallet = require('../../models/Wallet');
const User = require('../../models/UserModel');


exports.getAllWalletMethod = catchAsync(async (req, res, next) => {
    const walletMethodData = await WalletMethod.find({ status: COMMON.ACTIVE });
    const total_walletmethod = await walletMethodData.length;
    // SEND RESPONSE
    res.status(200).json({
        status: 'success',
        total_record: total_walletmethod,
        data: walletMethodData,
        messages: "Wallet Method Retrived successfully"
    });
});

exports.getWalletMethod = catchAsync(async (req, res, next) => {
    const walletMethodData = await WalletMethod.findById(req.params.id);
    // SEND RESPONSE
    res.status(200).json({
        status: 'success',
        data: walletMethodData,
        messages: "Wallet Method Retrived successfully"
    });
});
// get wallet payment method
exports.getWalletPaymentMethod = catchAsync(async (req, res, next) => {
    const walletCurrency = await WalletCurrencyModel.findById(req.params.id);
    if (!walletCurrency)   return next(new AppError('No document found with that ID', 404));
    // const depositMethods = await DepositMethod.find({ status: COMMON.ACTIVE,wallet_currency_id: walletCurrency._id}).populate('wallet_method_id');
    // if (!depositMethods)   return next(new AppError('No document found with that ID', 404));
    // SEND RESPONSE
    res.status(200).json({
        status: 'success',
        totalRecord: depositMethods.length,
        data: depositMethods,
        messages: "Deposit Method Retrived successfully"
    });
});
// get wallet payment method
exports.getWithdrawPaymentMethod = catchAsync(async (req, res, next) => {
    console.log("dgfghfghfghfhfh");
    
    const walletCurrency = await WalletCurrencyModel.findById(req.params.id);
    if (!walletCurrency)   return next(new AppError('No document found with that ID', 404));
    const withdrawMethods = await WithdrawMethod.find({ status: COMMON.ACTIVE,wallet_currency_id: walletCurrency._id}).populate('wallet_method_id');
    if (!withdrawMethods)   return next(new AppError('No document found with that ID', 404));
    console.log(withdrawMethods,"withdrawMethods");
    
    // SEND RESPONSE
    res.status(200).json({
        status: 'success',
        totalRecord: withdrawMethods.length,
        data: withdrawMethods,
        messages: "Withdraw Method Retrived successfully"
    });
});

// exports.getWalletMethodAccordingFiat = catchAsync(async(req,res,next)=>{
//     const fiat = req.params.is_fiat ? req.params.is_fiat : false;
//     let condition = fiat == 'true' ?
//         { code: { $regex: /^INR$/i } }:
//         { code: { $not: { $regex: /^INR$/i } } }


//     // const walletData = await WalletCurrencyModel.find(condition).populate("wallet_method_id")
//     const query =  new APIFeatures(
//         WalletCurrencyModel.find(condition).populate("wallet_method_id"),
//         req.query
//     ).searchCurrencySearch()
//     const walletData = await query.query;

//     if (!walletData.length)   return next(new AppError('No document found with this query', 404));
//      // SEND RESPONSE
//      res.status(200).json({
//         status: 'success',
//         totalRecord: walletData.length,
//         data: walletData,
//         messages: "Wallet Method Retrived successfully"
//     });
// })


// exports.getWalletMethodAccordingFiat = catchAsync(async (req, res, next) => {
//     let loggedInUserId = req.user._id;

//     const fiat = req.params.is_fiat ? req.params.is_fiat : false;
//     let condition = fiat == 'true' ?
//         { code: { $regex: /^INR$/i } }:
//         { code: { $not: { $regex: /^INR$/i } } }

//     let hide = req.query.hide || false ;
//     let conditionForHide = [
//       { $eq: ["$wallet_currency_id", "$$walletCurrencyId"] }, // Match wallet_currency_id
//       { $eq: ["$user_id", loggedInUserId] }
//     ]
//     if(hide === 'true'){
//       conditionForHide = [
//         { $eq: ["$wallet_currency_id", "$$walletCurrencyId"] }, // Match wallet_currency_id
//         { $eq: ["$user_id", loggedInUserId] }, // Match user_id
//         { $ne: ["$balance", 0] },
//       ]
//     }
//     let query = [
//         {
//           $lookup: {
//             from: "wallet_methods",
//             localField: "wallet_method_id",
//             foreignField: "_id",
//             as: "wallet_method_id",
//           },
//         },
//         {
//           $lookup: {
//             from: "wallets",
//             let: { walletCurrencyId: "$_id" }, // Variable for wallet_currency_id
//             pipeline: [
//               {
//                 $match: {
//                   $expr: {
//                     $and: conditionForHide,
//                   },
//                 },
//               },
//             ],
//             as: "wallet",
//           },
//         },
//         {
//           $match: condition, // Your existing match condition
//         },
//         {
//           $unwind: "$wallet_method_id",
//         },
//         {
//           $unwind: "$wallet",
//         }
//     ]
//     if(req.query.search){
//         query.push({
//             $match: {
//                 $or : [
//                     { name: { $regex: req.query.search, $options: 'i' } },
//                     { code: { $regex: req.query.search, $options: 'i' } },
//                 ]
//             }
//         })
//     }

//     let walletData = await WalletCurrencyModel.aggregate(query);
//      // SEND RESPONSE
//      res.status(200).json({
//         status: 'success',
//         totalRecord: walletData.length,
//         data:walletData,
//         messages: "Wallet Method Retrived successfully"
//     });

// })



exports.getWalletMethodAccordingFiat = catchAsync(async (req, res, next) => {
  let loggedInUserId = req.user._id;

  const fiat = req.params.is_fiat ? req.params.is_fiat : false;
  let condition = fiat == 'true' ?
      { code: { $regex: /^INR$/i } } :
      { code: { $not: { $regex: /^INR$/i } } }

  let hide = req.query.hide || false;
  let conditionForHide = [
      { $eq: ["$wallet_currency_id", "$$walletCurrencyId"] }, // Match wallet_currency_id
      { $eq: ["$user_id", loggedInUserId] }
  ];
  if (hide === 'true') {
      conditionForHide = [
          { $eq: ["$wallet_currency_id", "$$walletCurrencyId"] }, // Match wallet_currency_id
          { $eq: ["$user_id", loggedInUserId] }, // Match user_id
          { $ne: ["$balance", 0] },
      ];
  }

  // Add a $match stage to filter wallets with status: true
  const statusMatch = {
      status: true
  };

  // Filter wallet methods with status: true
  const walletMethodStatusMatch = {
      'wallet_method_id.status': true
  };

  let query = [
      {
          $lookup: {
              from: "wallet_methods",
              localField: "wallet_method_id",
              foreignField: "_id",
              as: "wallet_method_id",
          },
      },
      {
          $lookup: {
              from: "wallets",
              let: { walletCurrencyId: "$_id" }, // Variable for wallet_currency_id
              pipeline: [
                  {
                      $match: {
                          $expr: {
                              $and: conditionForHide,
                          },
                      },
                  },
              ],
              as: "wallet",
          },
      },
      {
          $match: condition, // Your existing match condition
      },
      {
          $unwind: "$wallet_method_id",
      },
      {
          $unwind: "$wallet",
      }
  ];

  if (req.query.search) {
      query.push({
          $match: {
              $or: [
                  { name: { $regex: req.query.search, $options: 'i' } },
                  { code: { $regex: req.query.search, $options: 'i' } },
              ]
          }
      });
  }

  // Append the statusMatch to filter out wallets with status: false
  query.push({
      $match: statusMatch
  });

  // Append the walletMethodStatusMatch to filter out wallet methods with status: false
  query.push({
      $match: walletMethodStatusMatch
  });

  let walletData = await WalletCurrencyModel.aggregate(query);

  // SEND RESPONSE
  res.status(200).json({
      status: 'success',
      totalRecord: walletData.length,
      data: walletData,
      messages: "Wallet Method Retrived successfully"
  });
});




