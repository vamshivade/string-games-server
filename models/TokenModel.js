const mongoose = require('mongoose');

const TokenSchema = new mongoose.Schema({
  
    Token_Name: {
        type: String,
    },  
    TokenImageLink: {
        type: String,
        default:null,
    },
    TokenAddress: {
        type: String,
        default:null,
    },
    Network: {
        type: String,
        default:null,
    },
    Status: {
        type: String,
        default:"Active",
    },
    AddedBy: {
        type: String,
        default:null,
    }
}, {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
});
const Token = mongoose.model('Token', TokenSchema);
module.exports = Token;   