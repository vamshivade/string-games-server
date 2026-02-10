const mongoose = require('mongoose');

const RewardHistorySchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',    
    },
    date: {
        type: String,
    },
    remark: {
        type: String,
    },
    amount: {
        type: Number,
    }, 
    min_value: {
        type: Number,
    }, 
    max_value: {
        type: Number,
    }, 
    probability: {
        type: Number,
    },    
}, {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
});
const Reward_hidtory = mongoose.model('reward_history', RewardHistorySchema);
module.exports = Reward_hidtory;