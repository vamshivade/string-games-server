const mongoose = require('mongoose');

const UsertaskSchema = new mongoose.Schema({

    user_id: {
       
        type: mongoose.Schema.Types.ObjectId,
    },
    TaskId: {
        type: mongoose.Schema.Types.ObjectId,
        
    },
    RewardPoints: {
        type: Number,
        
    },
    Status: {
        type: String,
       
    }
}, {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
});
const Usertasks = mongoose.model('Usertasks', UsertaskSchema);
module.exports = Usertasks;   