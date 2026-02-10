const catchAsync = require("../../utils/CatchSync");;
const User = require("../../models/UserModel");
const axios = require("axios");
const CryptoJS = require("crypto-js");
const key = process.env.KEY;
const iv = process.env.IV;
const fetch = require("node-fetch");
const log4js = require("log4js");
log4js.configure({
  appenders: { log: { type: "file", filename: "./../log/log.log" } },
  categories: { default: { appenders: ["log"], level: "error" } },
});
var logger = log4js.getLogger("log");
logger.level = "debug";

exports.register = catchAsync(async (req, res, next) => {
  const { name, email, password } = req.body;
  const user = await User.findOne({ email: email, email_verify: true });
  let data = JSON.stringify({
    name: name,
    email: email,
    password: password,
  });

  let config = {
    method: "post",
    maxBodyLength: Infinity,
    url: `${process.env.BLOCK_CHAIN_URL}/api/admin/register`,
    headers: {
      "Content-Type": "application/json",
    },
    data: data,
  };

  axios
    .request(config)
    .then((response) => {
      return res.status(200).json({
        status: "fail",
        message: response.data.message,
      });
    })
    .catch((error) => {
      console.log(error);
      return res.status(400).json({
        status: "fail",
        data: error,
        message: JSON.stringify(error.message, true),
      });
    });
});

exports.createWallet = catchAsync(async (req, res, next) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email, email_verify: true });
  let data = JSON.stringify({
    email: email,
  });

  let config = {
    method: "post",
    maxBodyLength: Infinity,
    url: `${process.env.BLOCK_CHAIN_URL}/api/wallet/createwallet`,
    headers: {
      "Content-Type": "application/json",
    },
    data: data,
  };

  axios
    .request(config)
    .then(async (response) => {
      // await user.updateOne({
      //   wallet_id: response.data.data.addr,
      // });
      return res.status(200).json({
        status: "fail",
        message: response.data.message,
      });
    })
    .catch((error) => {
      console.log(error);
      return res.status(400).json({
        status: "fail",
        data: error,
        message: "Request failed",
      });
    });
});

exports.wallettransaction = catchAsync(async (req, res, next) => {
  const { wallet_id } = req.body;
  const blockChainUrl = process.env.BLOCK_CHAIN_URL;
  let responseData = null;
  let data = {
    wallet_id: wallet_id,
  };
  await fetch(`${blockChainUrl}/api/wallet/wallettransaction`, {
    method: "POST",
    maxBodyLength: Infinity,
    body: JSON.stringify(data),
    headers: {
      "Content-type": "application/json",
    },
  })
    .then(async function (response) {
      responseData = await response.json();
      if (responseData.status == 200) {
        return res.status(200).json({
          status: "success",
          data: {
            responseData,
          },
          message: "Wallet balance fetched successfully.",
        });
      } else {
        return res.status(200).json({
          status: "success",
          data: {
            responseData,
          },
          error: "Something wrong! Try again later.",
          message: "Wallet balance fetched successfully.",
        });
      }
    })
    .catch(function (error) {
      console.log(error);
      return res.status(422).json({
        status: "fail",
        data: error,
        message: "Request failed",
      });
    });

  return res.status(200).json({
    status: "success",
    data: {
      responseData,
    },
    message: "Wallet balance fetched successfully.",
  });
});

exports.getWallet = catchAsync(async (req, res, next) => {
  const data = req.body;
  let responseData;
  await fetch(`${process.env.BLOCK_CHAIN_URL}/api/wallet/getwallet`, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-type": "application/json",
    },
    // body: JSON.stringify(data)
  })
    .then(async function (response) {
      var rawResponse = await response.json();
      responseData = rawResponse.data;
    })
    .catch(function (error) {
      return res.status(400).json({
        status: "fail",
        data: error,
        message: "Request failed",
      });
    });
  var bytes = CryptoJS.AES.decrypt(responseData, key, iv);
  var originalText = JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  // send response to banner
  res.status(200).json({
    status: "success",
    data: originalText,
    message: "Wallet has been fetched successfully.",
  });
});

exports.getwallettransactionbywalletid = catchAsync(async (req, res, next) => {
  const data = req.body;
  let getData;

  await fetch(
    "https://masterapi.idlemine.io/api/wallet/getwallettransactionbywalletid",
    {
      method: "POST",
      body: JSON.stringify(data),
      headers: {
        "Content-type": "application/json",
      },
      // body: JSON.stringify(data)
    }
  )
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      getData = data;
    })
    .catch(function (error) {
      console.log("Request failed", error);
    });

  // send response to banner
  res.status(200).json({
    status: "success",
    server2: getData,
    message: "Wallet has been fetched successfully.",
  });
});

exports.getcompletedtransfer = catchAsync(async (req, res, next) => {
  const data = req.body;
  let getData;

  await fetch("https://masterapi.idlemine.io/api/wallet/getcompletedtransfer", {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-type": "application/json",
    },
    // body: JSON.stringify(data)
  })
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      getData = data;
    })
    .catch(function (error) {
      console.log("Request failed", error);
    });

  // send response to banner
  res.status(200).json({
    status: "success",
    server2: getData,
    message: "transfer has been fetched successfully.",
  });
});

exports.getpendingtransfer = catchAsync(async (req, res, next) => {
  const data = req.body;
  let getData;

  await fetch("https://masterapi.idlemine.io/api/wallet/getpendingtransfer", {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-type": "application/json",
    },
    // body: JSON.stringify(data)
  })
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      getData = data;
    })
    .catch(function (error) {
      console.log("Request failed", error);
    });

  // send response to banner
  res.status(200).json({
    status: "success",
    server2: getData,
    message: "transfer has been fetched successfully.",
  });
});

exports.createWithdrawal = async (data) => {
  const { email, wallet_id, value } = data;
  let withdrawResponse = JSON.stringify({
    email: email,
    walletId: wallet_id,
    value: value,
  });

  await fetch(`${process.env.BLOCK_CHAIN_URL}/api/wallet/createWithdrawal`, {
    method: "POST",
    body: withdrawResponse,
    headers: {
      "Content-type": "application/json",
    },
    // body: JSON.stringify(data)
  })
    .then(async function (response) {
      var responseData = await response.json();
      if (responseData.status == 200) {
        return {
          status: "success",
          message: "Withdraw Request Create Successfully.",
        };
      } else {
        return {
          status: "success",
          message: "Something Wrong!Try again later.",
        };
      }
    })
    .catch(function (error) {
      console.log("Request failed", error);
    });
};

exports.createsetting = async (data) => {
  let config = {
    method: "post",
    maxBodyLength: Infinity,
    url: `${process.env.BLOCK_CHAIN_URL}/api/setting/createsetting`,
    headers: {
      "Content-Type": "application/json",
    },
    data: data,
  };

  axios
    .request(config)
    .then(async (response) => {
      if (response.data.status == 200) {
        return response.data.message;
      }
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

exports.getsetting = catchAsync(async (req, res, next) => {
  const data = req.body;
  let getData;

  await fetch("https://masterapi.idlemine.io/api/setting/getsetting", {
    method: "GET",
    // body : JSON.stringify(data),
    headers: {
      "Content-type": "application/json",
    },
    // body: JSON.stringify(data)
  })
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      getData = data;
    })
    .catch(function (error) {
      console.log("Request failed", error);
    });

  // send response to banner
  res.status(200).json({
    status: "succeqqqqss",
    server2: getData,
    message: "List of Setting has been fetched successfully.",
  });
});

exports.updatesetting = catchAsync(async (req, res, next) => {
  const data = req.body;
  let getData;

  await fetch("https://masterapi.idlemine.io/api/setting/updatesetting", {
    method: "GET",
    // body : JSON.stringify(data),
    headers: {
      "Content-type": "application/json",
    },
    // body: JSON.stringify(data)
  })
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      getData = data;
    })
    .catch(function (error) {
      console.log("Request failed", error);
    });

  // send response to banner
  res.status(200).json({
    status: "succeqqqqss",
    server2: getData,
    message: "Data Updated",
  });
});

// Deposit Request



