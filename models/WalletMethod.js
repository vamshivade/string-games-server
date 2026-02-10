const mongoose = require('mongoose');

const WalletMethodSchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true
    },
    type: {
        type: String,
    },
    status: {
        type: Boolean,
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
const WalletMethod = mongoose.model('Wallet_Method', WalletMethodSchema);
module.exports = WalletMethod;   