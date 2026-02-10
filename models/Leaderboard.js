const mongoose = require('mongoose');
const WeeklyLeaderboardData = new mongoose.Schema({
  Leaderboard: {type: Array},
    Week: { 
      type: String 
    },
    Leaderboardtype: {
      type: String
    },
    
  


}, {
  timestamps: true,
  toJSON: { virtual: true },
  toObject: { virtual: true },
});
const WeeklyLeaderboard = mongoose.model('WeeklyLeaderboard', WeeklyLeaderboardData);
module.exports = WeeklyLeaderboard;