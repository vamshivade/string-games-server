const mongoose = require('mongoose');

const BoosterTransactionSchema = new mongoose.Schema({
    User_Id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        index:true
      },
    Amount: {
        type: Number,
        
    },
   Charge: {
        type: Number,
       
    },
    TransactionHash: {
        type: String,
    },
    Booster_Id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Boosters",
        index:true
    },
    BoosterStart:{
         type: Date,
         timestamps: true
    },
    BoosterEnd:{
        type: Date,
        timestamps: true  
    },
    Status:{
        type: String,
        default:"Pending",
        index:true
    }
}, {
    timestamps: true,
});
// General Setting Schema
const BoosterTransaction = mongoose.model('Booster_Transactions', BoosterTransactionSchema);
module.exports = BoosterTransaction;