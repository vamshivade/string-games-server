const mongoose = require('mongoose');

const LoginHistroySchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    browser: {
        type: String,
    },
    ip_address: {
        type: String,
    },
    app_type: {
        type: String,
    },
}, {
    timestamps: true,
    toJSON: { virtual: true },
    toObject: { virtual: true },
});
const LoginHistroy = mongoose.model('Login_Histroy', LoginHistroySchema);
module.exports = LoginHistroy;   