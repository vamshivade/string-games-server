const mongoose = require('mongoose');

const CurrrencySchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true,
    },
    code: {
        type: String,
    }, 
    image: {
        type: String,
    },  
    symbol: {
        type: String,
    },
}, {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
});
const Currrency = mongoose.model('Currrency', CurrrencySchema);
module.exports = Currrency;   