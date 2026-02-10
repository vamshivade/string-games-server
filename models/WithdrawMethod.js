const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const WithdrawMethodSchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true,
    },
    wallet_method_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Wallet_Method',
    },
    wallet_currency_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Wallet_Currency',
    },
    currency: {
        type: String,
    },
    min_limit: {
        type: Number,
        default: 0,
    },
    max_limit: {
        type: Number,
        default: 0,
    },
    fixed_charge: {
        type: Number,
        default: 0,
    },
    percent_charge: {
        type: Number,
        default: 0,
    },
    description: {
        type: String
    },
    data: {
        type: Object,
    },
    status: {
        type: Boolean,
        default: 0,
    },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
WithdrawMethodSchema.pre('/^find/', async function (next) {
    next();
});
WithdrawMethodSchema.pre('save', async function (next) {
    next();
});
const WithdrawMethod = mongoose.model('Withdraw_Method', WithdrawMethodSchema);
module.exports = WithdrawMethod;
