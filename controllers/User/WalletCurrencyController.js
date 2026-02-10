const WalletCurrency = require("../../models/WalletCurrencyModel");
const WalletMethod = require("../../models/WalletMethod");
const Wallet = require("../../models/Wallet");
const User = require("../../models/UserModel");
const catchAsync = require("../../utils/CatchSync");
const AppError = require("../../utils/ApiError");
const APIFeatures = require("../../utils/ApiFeature");
const ApiFeartureAggerate = require("./../../utils/ApiFeartureAggerate");
const multer = require("multer");
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const multerStorage = multer.memoryStorage();
const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(new AppError("Please upload only images.", 400), false);
  }
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});
exports.uploadWalletCurrencyPhoto = upload.single("image");

exports.resizeWalletCurrencyPhoto = catchAsync(async (req, res, next) => {
  if (!req.file) return next();
  const mimetype = req.file.mimetype;
  const imageType = mimetype.split("/");
  req.file.image = `walletcurrency-${Date.now()}.` + imageType[1];
  await sharp(req.file.buffer).toFile(`public/img/currency/${req.file.image}`);
  next();
});

// get all wallet currencies
exports.getAllWalletCurrencys = catchAsync(async (req, res, next) => {
  const condition = [
    {
      $lookup: {
        from: "wallet_methods",
        localField: "wallet_method_id",
        foreignField: "_id",
        as: "wallet_method_id",
        pipeline: [
          {
            $project: {
              name: 1,
              type: 1,
              status: 1,
            },
          },
        ],
      },
    },
    {
      $sort: {
        createdAt: -1,
      },
    },
  ];
  if (req.query.search) {
    condition.push({
      $match: {
        $or: [
          {
            name: {
              $regex: req.query.search,
              $options: "i",
            },
          },
          {
            "wallet_method_id.name": {
              $regex: req.query.search,
              $options: "i",
            },
          },
        ],
      },
    });
  }
  const features = await WalletCurrency.aggregate(
    new ApiFeartureAggerate(condition, req.query).aggregate()
  );
  const total_record = await WalletCurrency.aggregate(
    new ApiFeartureAggerate(condition, req.query).totalAggregate()
  );
  // SEND RESPONSE
  res.status(200).json({
    status: "success",
    total_record: total_record.length,
    results: features.length,
    data: features,
    message: "WalletCurrency Retrieved Successfully.",
  });
});
// crete walletCurrency
exports.storeWalletCurrency = catchAsync(async (req, res, next) => {
  const walletMethod = await WalletMethod.findById(req.body.wallet_method_id);
  if (!walletMethod) {
    return next(
      new AppError("No document found with that Wallet Method ID", 404)
    );
  }
  let showOrder = 0;
  const walletCurrencyCount = await WalletCurrency.countDocuments();
  if (walletCurrencyCount > 0) {
    showOrder = walletCurrencyCount + 1;
  }
  const walletCurrency = await WalletCurrency.create({
    name: req.body.name,
    wallet_method_id: walletMethod._id,
    code: req.body.code,
    symbol: req.body.symbol,
    status: req.body.status,
    showOrder: showOrder,
    image:
      req.file && req.file.image
        ? "public/img/currency/" + req.file.image
        : null,
  });
  const checkWallet = await Wallet.countDocuments({
    wallet_id: walletCurrency?._id,
  });
  if (checkWallet == 0) {
    const allUsers = await User.find();
    const walletData = allUsers?.map((element) => ({
      user_id: element?._id,
      wallet_currency_id: walletCurrency?._id,
      wallet_id: null,
      balance: 0,
      bonus_balance: 0,
      status: false,
    }));

    await Wallet.insertMany(walletData);
  }
  // Send Response
  res.status(200).json({
    status: "success",
    message: "WalletCurrency Created Successfully",
  });
});
// get walletCurrency
exports.getWalletCurrency = catchAsync(async (req, res, next) => {
  let walletCurrency = await WalletCurrency.findById(req.params.id).populate(
    "wallet_method_id"
  );
  let countWalletCurrency = await WalletCurrency.countDocuments();
  // walletCurrency not found
  if (!walletCurrency) {
    return next(new AppError("No document found with that ID", 404));
  }

  res.status(200).json({
    status: "success",
    data: walletCurrency,
    totalWalletCurrency: countWalletCurrency,
    message: "WalletCurrency Retrieved Successfully.",
  });
});
// delete walletCurrency
exports.deleteWalletCurrency = catchAsync(async (req, res, next) => {
  let walletCurrency = await WalletCurrency.findByIdAndDelete(req.params.id);
  // walletCurrency not found
  if (!walletCurrency) {
    return next(new AppError("No document found with that ID", 404));
  }

  res.status(200).json({
    status: "success",
    message: "WalletCurrency deleted Successfully.",
  });
});
// update walletCurrency
exports.updateWalletCurrency = catchAsync(async (req, res, next) => {
  const { showOrder } = req.body;
  let walletCurrency = await WalletCurrency.findById(req.params.id);
  // data not found
  if (!walletCurrency) {
    return next(new AppError("No document found with that ID", 404));
  }
  if (parseInt(showOrder) !== walletCurrency.showOrder) {
    //1. Find all records excluding the modified one
    const getWalletCurrencyData = await WalletCurrency.find({
      _id: { $ne: walletCurrency._id },
    });
    // 2. Define a variable to track the new showOrder
    let newShowOrder = 1;
    // 3. Iterate through the records and update their showOrder
    for (const element of getWalletCurrencyData) {
      if (newShowOrder === parseInt(showOrder)) {
        newShowOrder++; // Place the modified record at the specified position
      }
      // 4. Update the showOrder for each record
      await WalletCurrency.findByIdAndUpdate(element._id, {
        showOrder: newShowOrder,
      });

      newShowOrder++;
    }
    // 5. Finally, update the showOrder for the bonus being modified
    await WalletCurrency.findByIdAndUpdate(walletCurrency?._id, {
      showOrder: parseInt(showOrder),
    });
  }
  if (walletCurrency.image && req.file) {
    fs.unlink(
      path.resolve(`${__dirname}/../../${walletCurrency.image}`),
      (err) => {
        if (err) console.log(err);
      }
    );
  }
  const walletMethod = await WalletMethod.findById(req.body.wallet_method_id);
  if (!walletMethod) {
    return next(
      new AppError("No document found with that Wallet Method ID", 404)
    );
  }
  if (!req.body.status) {
    const usdtCurrency = await WalletCurrency.findOne({
      code: "USDT",
    });
    const wallets = await Wallet.find({
      wallet_currency_id: walletCurrency?.id,
      status: true,
    });
    for (const element of wallets) {
      const newWallet = await Wallet.findOne({
        user_id: element?.user_id,
        wallet_currency_id: usdtCurrency?.id,
      });
      newWallet.updateOne({
        status: true,
      });
    }
    await Wallet.updateMany(
      {
        wallet_currency_id: walletCurrency?.id,
        status: true,
      },
      {
        status: false,
      }
    );
  }
  await walletCurrency.updateOne(
    {
      name: req.body.name,
      wallet_method_id: walletMethod._id,
      code: req.body.code,
      symbol: req.body.symbol,
      showOrder:
        showOrder === WalletCurrency?.showOrder
          ? WalletCurrency?.showOrder
          : parseInt(showOrder),
      status: req.body.status,
      image:
        req.file && req.file.image
          ? "public/img/currency/" + req.file.image
          : walletCurrency.image,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  res.status(200).json({
    status: "success",
    message: "Wallet Currency Updated successfully.",
  });
});

// // get wallet Deposti Currency
// exports.getWalletDepositCurrency = catchAsync(async (req, res, next) => {
//     let walletMethod = await WalletMethod.findById(req.params.id);
//     if (!walletMethod) {
//         return next(new AppError('No document found with that ID', 422));
//     }
//     let walletCurrencies = await WalletCurrency.find({ wallet_method_id: walletMethod._id, status: true }).populate('wallet_method_id');
//     // wallet currency not found
//     if (!walletCurrencies) {
//         return next(new AppError('No document found with that ID', 422));
//     }

//     res.status(200).json({
//         status: 'success',
//         data: walletCurrencies,
//         message: 'Wallet Currency Retrieved Successfully.',
//     });
// });

// get wallet Deposti Currency
// exports.getWalletDepositCurrency = catchAsync(async (req, res, next) => {
//     let walletMethod = await WalletMethod.findById(req.params.id);
//     if (!walletMethod) {
//         return next(new AppError('No document found with that ID', 422));
//     }
//     let walletCurrencies = await WalletCurrency.find({ wallet_method_id: walletMethod._id, status: true }).populate('wallet_method_id');
//     // wallet currency not found
//     if (!walletCurrencies) {
//         return next(new AppError('No document found with that ID', 422));
//     }

//     res.status(200).json({
//         status: 'success',
//         data: walletCurrencies,
//         message: 'Wallet Currency Retrieved Successfully.',
//     });
// });

// get wallet Deposti Currency
exports.getWalletDepositCurrency = catchAsync(async (req, res, next) => {
  let walletMethod = await WalletMethod.findById(req.params.id);
  if (!walletMethod) {
    return next(new AppError("No document found with that ID", 422));
  }
  let walletCurrencies = await WalletCurrency.find({
    wallet_method_id: walletMethod._id,
    status: true,
  })
    .populate("wallet_method_id")
    .lean(); // Use the lean() function to return plain JavaScript objects

  // wallet currency not found
  if (!walletCurrencies) {
    return next(new AppError("No document found with that ID", 422));
  }

  // Add "id" field based on "_id" field for each walletCurrency
  walletCurrencies = walletCurrencies.map((currency) => ({
    ...currency,
    id: currency._id,
  }));

  res.status(200).json({
    status: "success",
    data: walletCurrencies,
    message: "Wallet Currency Retrieved Successfully.",
  });
});

exports.getAllActiveCurrency = catchAsync(async (req, res, next) => {
  let walletCurrencies = await WalletCurrency.find({
    status: true,
  })
    .sort({ showOrder: 1 })
    .populate("wallet_method_id");

  res.status(200).json({
    status: "success",
    data: walletCurrencies,
    message: "Wallet Currency Retrieved Successfully.",
  });
});
