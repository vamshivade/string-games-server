const mongoose = require("mongoose");

const WalletCurrencySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      unique: true,
    },
    wallet_method_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet_Method",
    },
    code: {
      type: String,
    },
    symbol: {
      type: String,
    },
    status: {
      type: Boolean,
      default: false,
    },
    image: {
      type: String,
    },
    showOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
  }
);
const WalletCurrency = mongoose.model("Wallet_Currency", WalletCurrencySchema);
module.exports = WalletCurrency;
