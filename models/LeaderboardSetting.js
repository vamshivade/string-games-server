const mongoose = require('mongoose');

const LeaderboardSettingSchema = new mongoose.Schema({
    Token_Id: {
        type: String,
    },
    RewardAmount: {
        type: Number,
    },
    NoOf_Winners: {
        type: Number,
    },
    Announcement: {
        type: String,
    },
    Status:{
        type: String,
        default:"Active"
    },
    AddedBy: { 
    type: String, 
    }
}, {
    timestamps: true,
});
// General Setting Schema
const LeaderboardSetting = mongoose.model('Leaderboard_Setting', LeaderboardSettingSchema);
module.exports = LeaderboardSetting;