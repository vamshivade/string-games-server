const mongoose = require('mongoose');

const ReferralHistroySchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        index: true,
    },
    wallet_currency_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Wallet_Currency",
        index: true,
    },
    refer_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        index: true,
    },
    amount: {
        type: Number,
    },
    status: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
});
const ReferralHistroy = mongoose.model('Referral_Histories', ReferralHistroySchema);
module.exports = ReferralHistroy;
