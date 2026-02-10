const { object } = require('joi');
const mongoose = require('mongoose');
const validator = require('validator');

const GameSettingSchema = new mongoose.Schema({
    game_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Game',
    },
    wallet_currency_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Wallet_Currency",
    },
    min_invest_amount: {
        type: Number,
        required: [true, 'Min Limit must be required.'],
    },
    max_invest_amount: {
        type: Number,
        required: [true, 'Max Limit must be required.'],
    },
    min_payout_amount: {
        type: Number,
    },
    max_payout_amount: {
        type: Number,
    },
    status: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: true,
});
const GameSetting = mongoose.model('Game_Setting', GameSettingSchema);
module.exports = GameSetting;