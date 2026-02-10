const mongoose = require('mongoose');

const WalletSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',    
    },
    wallet_currency_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Wallet_Currency',
    },
    wallet_id: {
        type: String,
    }, 
    walletKey:{
        type: String,
    } ,
    balance: {
        type: Number,
        default: 0,
    },
    bonus_balance: {
        type: Number,
        default: 0,
    },
    Weekly_balances:{
        type: Number,
        default: 0,
    },
    status: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
});
const Wallet = mongoose.model('Wallet', WalletSchema);
module.exports = Wallet;   