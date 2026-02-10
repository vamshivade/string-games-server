const { object } = require('joi');
const mongoose = require('mongoose');
const validator = require('validator');

const GameSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name must be required.'],
    },
    alias: {
        type: String,
    },
    image: {
        type: String,
        default: null,
    },
    icon_image: {
        type: String,
        default: null,
    },
    win: {
        type: Number,
    },
    min_limit: {
        type: Number,
        default: 0,
        required: [true, 'Min Limit must be required.'],
    },
    max_limit: {
        type: Number,
        default: 0,
        required: [true, 'Max Limit must be required.'],
    },
    min_payout_amount: {
        type: Number,
        default: 0,
    },
    max_payout_amount: {
        type: Number,
        default: 0,
    },
    min_bet_number: {
        type: Number,
        default: 0,
    },
    max_bet_number: {
        type: Number,
        default: 0,
    },
    invest_back: {
        type: Boolean,
        default: false,
    },
    probable_win: {
        type: Number
    },
    type: {
        type: String,
    },
    multiply:{
        type: String
    },
    max_profit:{
        type: Number,
        default: 0,
    },
    level: {
        type: String
    },
    round_duration: {
        type: Number,
        default: 0,
    },
    min_mine_number: {
        type: Number,
        default: 0,
    },
    max_mine_number: {
        type: Number,
        default: 0,
    },
    result_duration: {
        type: Number
    },
    data: {
        type: Object,
    },
    instruction: {
        type: String
    },
    status: {
        type: Boolean,
        default: true,
    },
    createdAt: {
        type: Date,
        default: Date.now(),
    },
}, {
    timestamps: true,
});
const Game = mongoose.model('Game', GameSchema);
module.exports = Game;