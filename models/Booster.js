const mongoose = require('mongoose');

const BoosterSettingSchema = new mongoose.Schema({
   Name: {
        type: String,
        unique: true,
        index:true
    },
    Image: {
        type: String,
        
    },
   Price: {
        type: Number,
       
    },
    Booster_Multiplier: {
        type: Number,
        default:0,
    },
    Description: {
        type: String,
    },
    Timer_InMinutes:{
        type: Number,
    },
    Status:{
        type: String,
        default:"Active",
        index:true
    },
    AddedBy: { 
    type: String, 
    }
}, {
    timestamps: true,
});
// General Setting Schema
const BoosterSetting = mongoose.model('Boosters', BoosterSettingSchema);
module.exports = BoosterSetting;